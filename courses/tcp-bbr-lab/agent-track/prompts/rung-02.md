# 2 · Did the link slow down or did the app stop sending?

A photo upload fills the connection. A chat app then sends one short message and goes quiet. Both share the same path. Write down whether a slow delivery sample from the chat app should change your estimate of the speed a busy sender could reach.

**Ask your agent.** “A receiver can acknowledge ten packets almost together after the sender spent 100 ms sending them. Draw both intervals. Which interval bounds a believable delivery rate? Show how you will keep a quiet application from evicting a good sample.”

**Build.** Export `DeliveryEstimator` from `agent-track/src/mine/rung-02.mjs`. Construct it with a window length in rounds. Call `observe({round, packets, sendMs, ackMs, appLimited})` to get `{rate, best}`, both in packets per millisecond. The elapsed send and acknowledgment intervals span the same group of delivered packets. If both intervals are zero, the sample contributes zero. Ten packets sent over 100 ms still give at most 0.1 packet per millisecond even if their receipts arrive together. Keep the maximum from each eligible round, including multiple samples from the current round.

An application-limited group means the application ran out of data to send. Skip a lower sample from that group when updating the peak. A higher observed rate provides new evidence even during a short transfer. At the next eligible update, age out rounds outside the configured window.

**Run.** Run `node agent-track/trace.mjs 02`. Compare the second row's current rate with its retained peak. Then repeat with your module and run the rung 02 contract. If clustered acknowledgments imply a faster wire, have the agent print the two elapsed intervals used for that estimate.

**Transfer.** The user switches to a slower link during a long idle period. Give your agent a fresh sequence of busy transfers. Mark the first round where an old, fast sample should lose authority.
