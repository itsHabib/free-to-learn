# Why does a missing image delay the headline?

Open a page on a patchy connection. The picture is missing a piece, but the words have already reached your phone. Can your browser show them yet? In the [five-step studio](studio/index.html#part-1), make a prediction, run the delivery, then change one condition and see which files move.

| Short | Try the same case |
| --- | --- |
| 1 · A banner fills the download queue | [Turn-Taking Pieces](studio/index.html#part-1) |
| 2 · One piece goes missing | [One-Pipe Jam](studio/index.html#part-2) |
| 3 · The text takes its own lane | [Separate Lanes](studio/index.html#part-3) |
| 4 · A saved ticket lets the next visit start early | [Faster Greeting & Ticket](studio/index.html#part-4) |
| 5 · Your phone leaves Wi-Fi | [Network Switch](studio/index.html#part-5) |

For a closer look at packet loss, header compression or flow control, open the [visual primer and eight interactive lessons](index.html#start-here). To build the rules behind these examples with a coding agent, start the [five-part Node.js project](AGENT-TRACK.md). Each part gives you a change to make and a test that can catch a plausible mistake.


## Three ways in

1. **5-Step Transport Studio:** Open [`studio/index.html#part-1`](studio/index.html#part-1) to predict and test frame turn-taking, single-pipe head-of-line jams, independent QUIC lanes, 0-RTT tickets, and Wi-Fi-to-cellular handovers.
2. **Interactive Lessons (8 lessons):** Open [`index.html#start-here`](index.html#start-here) for the visual primer and 8 interactive labs on HPACK/QPACK, stream multiplexing, and QUIC recovery (`node --test tests/http2-quic.test.mjs`).
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build a five-rung transport scheduler with your coding agent (`cd agent-track && node --test test/*.test.mjs`).

## Run the studio locally

From this directory, run the command below and open [the studio on your computer](http://127.0.0.1:8787/studio/index.html). The course server supplies the content security policy. No install or build step is needed.

```sh
node serve.mjs 8787
```

## Check your work

```sh
node --test tests/*.test.mjs
node --test agent-track/test/*.test.mjs
```

With Playwright installed, run `node tests/playwright-studio.mjs` from this directory to exercise every studio step at phone and desktop sizes. It captures the landing page, the first prediction and the changed outcome for each step. The optional argument selects the screenshot folder. On this Mac the test acquires the shared Chrome lock.

The Shorts source and captions (`films/shorts-ladder/`) live alongside the course. These examples model a delivery under stated conditions. The timings in the lessons come from the simulator, with a three-round-trip recovery delay per lost packet and connections already open unless the lesson says otherwise.
