# Build a sender that keeps the call moving

Your upload still runs at full speed, but the person on your video call hears you a second late. Build a router that can reproduce that wait. Then give two senders the same wire and see whether each leaves room for the other.

Start with a prediction. Two packets reach the router together. A third comes one millisecond later. Each needs two milliseconds on its only outgoing wire. Write down when that third packet finishes. Ask your agent to mark when each packet arrives and when the wire becomes free. Keep both answers before running the first trace.

```sh
node agent-track/trace.mjs 01
```

Run the commands from the folder containing this guide. In a repository checkout it is `courses/tcp-bbr-lab/`. Use Node.js 22.13 or newer. You need no packages, network privileges or live network traffic.

## Work with your agent

Open the first prompt below. It gives you an incident, the interface your agent will implement, and an experiment. Record your prediction, then have your agent propose a design. Line up the predicted and observed times before you ask it to fix the first discrepancy.

| Short and studio | Project | Decision you own |
| --- | --- | --- |
| 1 · The delayed call | [Build a bottleneck](agent-track/prompts/rung-01.md) | Which clock determines when the next packet leaves? |
| 2 · The full pipe | [Measure delivery](agent-track/prompts/rung-02.md) | When does a quiet upload tell you anything about the wire's capacity? |
| 3 · Two measurements | [Probe and drain](agent-track/prompts/rung-03.md) | What should the sender do immediately after sending extra packets? |
| 4 · Space the packets | [Write a packet pacer](agent-track/prompts/rung-04.md) | Where does the next departure belong between acknowledgments? |
| 5 · A drop on Wi-Fi | [Race two uploads](agent-track/prompts/rung-05.md) | Does a late sender get a fresh view of the path? |

Set up your own work once. Each prompt names the module to create in this folder. Append to your own lab notes after each run. Keep the original prediction, the agent's suggestion, the first failing input, your fix and a new case of your own.

```sh
mkdir -p agent-track/src/mine
```

These commands run the first contract against the worked and faulty implementations, then against yours. The second command exits unsuccessfully if your module is missing or fails the contract. Use the third command to see your actual packet trace. Change `01` to move up a rung.

```sh
node --test agent-track/test/rung-01.test.mjs
BBR_CANDIDATE=agent-track/src/mine node --test agent-track/test/rung-01.test.mjs
node agent-track/trace.mjs 01 agent-track/src/mine
```

After all five modules are present, run the whole project together.

```sh
BBR_CANDIDATE=agent-track/src/mine node --test agent-track/test/*.test.mjs
```

The [worked modules](agent-track/src/reference/) and [deliberate faults](agent-track/src/traps/) are comparison material. Open them after your first attempt. To watch a fault change the output, give `agent-track/src/traps` as the last argument to the trace command.

## What the experiment measures

Packets share a first-in, first-out wire. The simulation advances to the next departure opportunity, acknowledgment or loss notice. Each packet has the same size. Sending a packet occupies the outgoing wire for a fixed time. A receipt comes back after a further fixed delay. The final experiment counts delivered packets once. It omits retransmissions and timeout recovery.

The sender follows the four phases of the original BBR algorithm (Bottleneck Bandwidth and Round-trip propagation time). Returning receipts tell it when a new group of packets has made the trip. Each round it updates its pace and limits how many packets can be waiting for a receipt. When it measures the empty path, it lowers that limit to four. Its delivery shares belong to the simulated start times, path, buffer and loss sequence. Try a different join time before drawing a conclusion about fairness.
