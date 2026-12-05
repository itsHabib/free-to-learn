# 2. Decide what a reader can see

A phone has the tail of an image and the whole headline. The image is missing its first byte. Predict what a reader receives immediately if the two files share a single ordered byte sequence. Now give each file a sequence of its own.

**Design request for your agent.** “Draw a read cursor (the next byte the app needs) and the pieces waiting beyond it. Show how both change when two pieces overlap. After I check the drawing, implement `work/rung-02.mjs`.”

Export class `Receiver`. Call `new Receiver('tcp')` for one ordered connection or `new Receiver('quic')` for independent streams. Its method `arrive(stream, offset, bytes)` returns an array of newly deliverable `{stream, byte}` objects, in order. Offset is the zero-based index of the first byte. Use a global offset for TCP and a stream-local offset for QUIC. Byte values range from 0 to 255. Inputs use nonnegative, safe integer offsets. Each call carries at most 65,536 bytes. Reject invalid bytes, invalid offsets, oversized inputs and an unsafe exclusive end with RangeError before recording any byte. Overlapping copies agree on byte values.

For TCP the log has already labeled each byte's file for the observer. A real TCP receiver delivers one byte sequence to the HTTP parser. For QUIC, the protocol carries a stream ID and offset. [QUIC stream data](https://www.rfc-editor.org/rfc/rfc9000.html#section-2.2)

```sh
QUIC_WORK=./work node --test agent-track/test/rung-02.test.mjs
```

**Audit.** Ask your agent to run a trace whose highest received offset lies beyond a hole. What proves the reader consumed every earlier byte? Save the first input that defeats a cursor based on the highest offset alone.

**Transfer.** Start an empty QUIC receiver. Each letter below stands for its ASCII byte. Predict the released stream labels and letters after each call, including an empty result when appropriate.

| Call | Stream | Stream-local offset | Bytes |
| --- | --- | --- | --- |
| 1 | image | 2 | CD |
| 2 | image | 0 | ABC |
| 3 | image | 1 | BCDE |

Start a fresh QUIC receiver and change only call 2's stream to headline. Each stream still counts from its own zero. Which result changes first?

For a separate TCP check, start a fresh TCP receiver. Deliver image byte A at connection offset 0, headline byte X at connection offset 2, then image byte B at connection offset 1. Which call releases X? The TCP offsets label positions in a single shared sequence.
