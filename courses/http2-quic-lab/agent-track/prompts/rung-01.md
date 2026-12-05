# 1. Give the headline a turn

A photo and a headline are ready together. The phone can draw the headline as soon as its last byte arrives. With room for two bytes per turn, predict the send order for a five-byte photo and a one-byte headline. Both files have equal weight and the photo starts.

**Design request for your agent.** “Sketch the queue after each turn. Which state belongs to a file? Which bytes tell the receiver where a piece belongs? Wait for my review, then implement the contract in `work/rung-01.mjs`.”

Export `schedule(streams, maxFrameSize = 16384)`. The input is a list of distinct nonzero stream IDs, each with `{id, bytes, weight}`. Bytes are a Uint8Array. The optional integer weight defaults to one and ranges up to 256. In each round, visit active streams in input order. Give each at most its weight in frames, then rotate. Skip empty writes in this exercise.

Return an array of Uint8Arrays, one HTTP/2 DATA frame each. Its nine-byte header contains the three-byte payload length, one-byte type (zero), one-byte flags and a four-byte stream ID, all in network byte order (most significant byte first). Set flag bit zero only on the stream's last frame. The reserved ID bit stays clear. Use a Uint8Array for the frame and copy the payload into it at byte nine.

The default payload cap is 16,384 bytes. Tiny caps of one or two bytes make the exercises easy to inspect by hand. Reject noninteger caps or caps outside 1 through 16,777,215 and invalid weights with RangeError. Weighted turns are this scheduler's policy. HTTP/2 specifies the frame format and negotiated size limit. [HTTP/2 framing](https://www.rfc-editor.org/rfc/rfc9113.html#section-4.1)

```sh
QUIC_WORK=./work node --test agent-track/test/rung-01.test.mjs
```

**Audit.** An agent shows that every byte arrived intact. Could its scheduler still delay the headline until the photo completes? Find the first frame that distinguishes the two behaviors.

**Transfer.** Give the photo weight two. Make the headline three frames long. Before running, mark the headline's first and last turn. Compare the actual header flags with your marks.
