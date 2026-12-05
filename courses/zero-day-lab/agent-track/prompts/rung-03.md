# 3. Own the delivery you checked

A producer lends a shelf to a receiver and may refill it as soon as the receiver returns. Two successive deliveries use the same shelf. Which bytes should a worker see when it opens the first delivery after lunch?

**Ask your agent** to draw the moment the receiver takes ownership. Implement `receive(published)` in `src/learner/snapshot.mjs`. The supplied view can cover just one slot of a larger shared buffer. The producer guarantees the slot stays stable while this call captures it.

Return “bytes required” for a non-byte view and “over capacity” if the view exceeds 66 bytes. Copy the entire view into private bytes before checking its header. Pass the copy to your frame parser. Return its verdict and owned payload.

Run the third suite. Point to the final read of producer-owned bytes. [Review two proposed lifetimes](../src/traps/rung-03.md). For transfer, design a handoff for two workers that can run at the same time. Identify who may write during capture and what signal returns the slot. Copying alone cannot promise a coherent instant if the producer is still writing.
