# Build the referee for a disputed match

A runner covers one metre in a tenth of a second. Two movement requests arrive together, each claiming that same tenth. The match server owns the clock. How far should it let the runner travel? Write your prediction before opening the first test. By the last rung you can hand another referee a replay and check whether it still contains the decisions that settled the match.

Use Node.js 22 or newer and a coding agent. Open a terminal in the folder containing this guide, then set up a folder for your work.

```sh
cd agent-track
mkdir -p src/work
```

| Referee decision | What you build |
| --- | --- |
| [1. How far can the runner move?](agent-track/prompts/rung-01.md) | A movement budget earned on the server clock |
| [2. Was the target there?](agent-track/prompts/rung-02.md) | A shot judge that can consult recent history |
| [3. What can a rival see?](agent-track/prompts/rung-03.md) | A server message that contains visible rivals |
| [4. Does this aim deserve review?](agent-track/prompts/rung-04.md) | A measure of sharp changes in aim and a running evidence test |
| [5. Is this the complete match?](agent-track/prompts/rung-05.md) | A chain of recorded decisions with a separate final receipt |

Each prompt gives you a case, a contract to hand your agent and a question to answer from its code. Save the first prediction, what the agent supplied, the failing test name and your revision together in your own notes. Keep the original answer when you change your mind.

Have the agent write the first implementation in `src/work/rung-01.mjs`. Run this from `agent-track/`.

```sh
AGENT_TRACK_SRC=src/work node --test test/rung-01.test.mjs
```

After each attempt, open the matching review note under `src/traps/`. Try the fresh case in the prompt. Compare the worked example in `src/reference/` when you can explain which assertion settles the dispute. To grade all five of your files, run the following command.

```sh
AGENT_TRACK_SRC=src/work node --test test/rung-*.test.mjs
```

Leaving out `AGENT_TRACK_SRC` runs the worked examples. Rung 4 includes a separate audit for labelled player recordings. Its classroom examples are synthetic.
