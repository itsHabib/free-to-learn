# Which parcels can the fast sorter take?

Two pickup lanes serve a parcel desk. A slow planner checks both lanes before it sends a parcel. A small model can answer sooner, but one poor choice leaves extra work for the next parcel. Build the evaluator that tells the dispatcher when to trust it.

Each shift starts with two empty lanes and contains fifty parcels. At each pickup, both lanes clear two units of work. A parcel adds two units to its usual lane or five to the other. A detour swaps the usual lane. Nine units fill a lane. Send the first parcel to its five-unit lane. How much work will remain in that lane just after the next pickup? Write your prediction before running the first check.

## Fast Path — `ftl` BYO-Agent CLI (`v0.2.0`)

Run guided Socratic modules, architecture design scenarios, SHA-256 tamper-locked practical labs (`--case 1..3`), and open-ended design reviews straight from your terminal with zero server cost:

```sh
brew tap itsHabib/tap && brew install ftl
ftl skill install

ftl learn specialist-cascade-lab
ftl exam specialist-cascade-lab --part a
ftl jam specialist-cascade-lab --case 1 && ftl verify --dir ./ftl-jam-specialist-cascade-lab-case-1
ftl exam specialist-cascade-lab --part c
```

## Start with a patch you can question

Use Node 22 or newer. Open a terminal in the folder containing this guide. All parcel data is generated locally. Each exercise starts with a plausible patch that has a known flaw.

```sh
CASCADE_IMPL=learner node --test agent-track/test/rung-01.test.mjs
```

Read the first failed assertion. It shows the behavior you need to change. Give your coding agent the architect prompt for that rung. Ask it for a design first, then challenge its assumptions. Keep your first prediction, the patch you ran, the failure and the help you used in your project notes. Keep later attempts beside the first.

The last column points to the numbered experiments in the [parcel-desk browser studio](https://freetolearn.world/specialist-cascade-lab.html). You can do all five coding exercises offline.

| Build in order | Which decision does the test settle? | Browser experiment |
| --- | --- | --- |
| [1. Record each choice](agent-track/prompts/rung-01.md) | Could the sorter have known that fact when this parcel arrived? | Part 4, split whole shifts |
| [2. Guard the dispatch](agent-track/prompts/rung-02.md) | Is there room after the parcel has been added? | Part 3, guard both sides |
| [3. Calibrate the handoff](agent-track/prompts/rung-03.md) | Which uncertain parcels should go back to the planner? | Part 2, the confident mistake |
| [4. Fit two cheap rivals](agent-track/prompts/rung-04.md) | Does learning beat a rule the desk could run cheaply? | Part 1 and Part 5, paying for a decision |
| [5. Replay a whole shift](agent-track/prompts/rung-05.md) | Which policy dispatches the same load with less waiting? | Part 5, sealed replay |

Each prompt names one file under `agent-track/src/work/` to edit. The shared desk supplies parcels, queue transitions, the slow planner and a small fitted classifier. The [desk source](agent-track/src/desk.mjs) is part of the exercise. The reference and trap directories are worked examples. Open those after recording your own attempt.

## Make the dispatch decision

```sh
CASCADE_IMPL=learner node --test agent-track/test/*.test.mjs
node agent-track/run.mjs learner
```

The runner trains the policies on nine shifts. It uses three different shifts to choose the fast model's cutoff, then replays the last three with those settings frozen. In this local exercise a sealed shift means its labels stay out of fitting and tuning. To compare with the worked version, run `node agent-track/run.mjs reference`.

Report how many parcels each policy dispatched or deferred, its planner calls, and total waiting work. Waiting includes unfinished work ahead of a parcel and its own handling work. A deferred parcel leaves the desk for later service and contributes no waiting work here. Compare waiting only alongside the number served. The work units are simulated. Measuring real speed or cost would require timing the actual sorters.
