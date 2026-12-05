# 3. Time a second try

A piece of the headline leaves at 10 milliseconds. With no reply yet, the sender sends the same piece again at 70. A receipt comes back at 90. What additional label would tell you which trip to time?

**Design request for your agent.** “Separate the identity of the bytes from the identity of each trip. Draw both sends and an acknowledgment arriving in reverse order. Show me which timestamps survive before implementing `work/rung-03.mjs`.”

Export class `PacketLog`. The clock uses milliseconds. Implement these operations in one packet-number space. For this model the first send gets packet number zero. Each later send or retry gets the previous highest number plus one. Real QUIC permits skipped numbers.

| Call | Result |
| --- | --- |
| `send(frame, now)` | Store a frame label and its send time. Return a fresh increasing integer packet number. |
| `retry(number, now)` | Send that outstanding packet's frame again. Return the new packet number. Preserve both timestamps. |
| `ack(number, now)` | On the first receipt for that number return `{frame, sample, smoothed}`. For unknown or duplicate receipts return `null`. |

The sample is elapsed time since that packet left. Initialize the smoothed round-trip time from the first sample. Each later sample contributes one eighth of the new estimate and the previous estimate supplies seven eighths. Each exercise receipt names one packet that requested acknowledgment. The receiver waits zero milliseconds before replying. [QUIC timing rules](https://www.rfc-editor.org/rfc/rfc9002.html#section-5)

```sh
QUIC_WORK=./work node --test agent-track/test/rung-03.test.mjs
```

**Audit.** Ask the agent to acknowledge the original *after* the retry. Which clock did it consult? Then acknowledge the same packet twice. What stops the second copy from changing the estimate?

**Transfer.** Insert an unrelated send between the original and its retry. Predict the packet numbers, then acknowledge the original first. Explain why the reused payload can have two different trip times.
