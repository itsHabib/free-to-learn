# 1 · Where did the call spend its time?

An upload and your voice packets leave the router by the same wire. A router update adds storage for waiting packets. Before running a test, write down which will change first during a long upload — its speed, the time your voice waits, or both.

**Ask your agent.** “Sketch the three arrival times 0, 0 and 1 ms. Each packet needs 2 ms on the wire. Mark service start and finish for each packet. Which state survives the arrival of the next packet? Wait for me to approve the timeline before coding.”

**Build.** In `agent-track/src/mine/rung-01.mjs`, export `Bottleneck`. Its constructor takes `{packetMs, slots}`. The slot count includes the packet already in service. Call `arrive(arrivalMs)` in time order. Return `{dropped: false, waitMs, finishMs}` or `{dropped: true}` for overflow. If a finish and an arrival coincide, the departing packet frees its place first.

**Run.** Use the commands for rung 01 in the guide. In the output of `node agent-track/trace.mjs 01`, the first table shows when packets finish. The second table compares Reno and CUBIC using the same wire. Both senders increase the number of packets they allow to travel before a reply. That limit is their sending window. Reno halves its window on a loss event. CUBIC cuts it less and uses elapsed time to grow back.

**Audit.** Locate the first row where the next packet arrives before its predecessor finishes. Can your agent account for every millisecond of the wait? Compare the middle waiting time across many deliveries through the shallow and deep buffers. If both builds report almost no delay, inspect the code that chooses the service start.

**Transfer.** Add a long idle gap followed by two simultaneous arrivals. Predict the wait for each. Save the input and output alongside your original prediction.
