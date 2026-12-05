# Why does a fast connection freeze a video call?

Start a photo upload while someone is talking. The upload still moves quickly, but the person on the call hears your next few words late. In this lab you'll change how the pieces of an upload, called packets, enter a router and see which changes actually shorten the wait.

Start the studio from this directory with Node.js 22 or later.

```sh
node serve.mjs 8766
```

Open [localhost:8766](http://localhost:8766/) in your browser. Change **Packets already waiting** and predict whether your voice will wait a second. The eight original lessons are available from the studio for a packet-by-packet record of what happened.

| Short | In the studio | With your coding agent |
| --- | --- | --- |
| 1 · The waiting line (`films/shorts-ladder/part-01-bufferbloat-traffic-jam/transcript.md`) | Put more packets ahead of your voice. How long does it wait? | Record when a packet arrives, leaves and gets a reply. |
| 2 · A full pipe (`films/shorts-ladder/part-02-pipe-width-and-round-trip/transcript.md`) | Find how much data can travel without a line that stays backed up. | Measure delivery speed when the app sometimes has nothing to send. |
| 3 · Two measurements (`films/shorts-ladder/part-03-impossible-twin-measurement/transcript.md`) | Decide when to measure speed and when to measure travel time. | Send extra packets, then slow down to clear them. |
| 4 · Spacing packets (`films/shorts-ladder/part-04-pacing-smooth-spacing/transcript.md`) | Send the same packets in a burst or at regular intervals. | Give each packet a departure time and count how many a small switch has to discard. |
| 5 · A missing packet (`films/shorts-ladder/part-05-random-loss-vs-real-congestion/transcript.md`) | Decide what one wireless loss tells you about the queue. | Let a second upload join, then measure its share and delay. |

[Build the five experiments with your coding agent](AGENT-TRACK.md). Each rung asks you to predict a failure, inspect a trace and test a repair. To check the worked implementations and their faulty counterparts, run these commands from this directory.

```sh
node --test tests/tcp-bbr.test.mjs
node --test agent-track/test/*.test.mjs
```

The original browser simulator uses one-millisecond ticks, a queue that drops arriving packets when full, and a delay before the sender hears of a loss. It does not resend missing packets. Lesson eight includes a case where the later flow gets very little bandwidth. The agent project documents the assumptions of its separate experiments. The sender that alternates speeding up and easing off is based on the original BBR design. [Read the original paper](https://web.stanford.edu/class/cs244/papers/bbr.pdf).

## Three ways in

1. **5-Step Bufferbloat Studio:** Run `node serve.mjs 8766` and open `http://localhost:8766/` to adjust waiting packets, pipe width, ProbeBW drain, burst pacing, and two-flow fairness.
2. **Interactive Lessons (8 lessons):** Open `index.html?lessons#start-here` for the visual primer and 8 interactive labs comparing CUBIC vs. BBR (`node --test tests/tcp-bbr.test.mjs`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build a bottleneck tracer and BBR pacer with your coding agent (`cd agent-track && node --test test/*.test.mjs`).
