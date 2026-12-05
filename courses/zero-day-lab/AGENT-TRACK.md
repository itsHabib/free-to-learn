# Keep a receiver inside its bounds

A delivery claims to carry four bytes. The receiver has room for four, but only three have arrived. Should it hand those three to the next worker? You will build a receiver that gives each delivery a repeatable verdict, keeps accepted bytes private, and releases them only to a reader with permission.

Start in this folder with Node.js 22 or later. No packages are needed. Each rung gives you a decision to make before your coding agent writes a module. Keep your first prediction, the result, and any change of mind together in your own notes.

| Build | What you can check |
| --- | --- |
| [1. Read a frame](agent-track/prompts/rung-01.md) | The payload must match its declared count and fit in the available space. |
| [2. Guard neighboring fields](agent-track/prompts/rung-02.md) | A refused write leaves a private seal and the next field intact. |
| [3. Take delivery](agent-track/prompts/rung-03.md) | The receiver can keep reading after the producer reuses its shelf. |
| [4. Keep the routes that count](agent-track/prompts/rung-04.md) | A smaller set of recorded runs still covers every observed transition. |
| [5. Release one resource](agent-track/prompts/rung-05.md) | A reader can open only the named resource it received permission for. |

## Run your first check

From the directory containing this guide, enter the project and create a folder for your work.

```sh
cd agent-track
mkdir -p src/learner
```

Work from inside `agent-track/` for the rest of the project. Open the first prompt and ask your agent for a design. When you agree on the behavior, have it write `src/learner/frame.mjs`. Then run the first check.

```sh
TRACK_IMPL=learner node --test test/rung-01.test.mjs
```

The test names show which contract failed. A missing module means the rung still needs its implementation. Keep the supplied tests intact. Add a case of your own for each transfer question. After rung five, run the whole gate against your work.

```sh
TRACK_IMPL=learner node --test test/rung-*.test.mjs
```

After your first attempt, use the [worked modules](agent-track/src/reference/) to compare decisions. Omitting `TRACK_IMPL=learner` runs the worked examples. The [review cards](agent-track/src/traps/) describe proposed designs for you to audit.
