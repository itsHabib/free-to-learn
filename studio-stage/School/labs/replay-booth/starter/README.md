# Replay Booth · Local project

Two screens disagree about a finish. Repair the six functions in
`rules.mjs` to rebuild positions, choose what a screen can show and make
a single finish announcement.

From the course folder, run this first check with Node.js 22 or later.
The initial rule is deliberately incomplete.

```sh
node starter/check.mjs 1
```

The first board position comes out as 12 cm. The checker expects 16 cm.
[Lesson 1](../lessons/01.md) shows what moved the board besides the
stroke. Update `position` and run the command again.

The numbers 1 through 6 correspond to `position`, `waiting`, `winner`,
`checkpoint`, `bells` and `shownAt`. The public cases in `cases.mjs`
describe the inputs and expected results. The browser runs these same
cases when you check a rule. A different implementation can pass.

Add `--keep` to save a passing copy in `starter/checkpoints/`. Keep a
separate copy of your work before trying the browser’s downloaded
`rules.mjs`. To try that version, put it in a fresh copy of this starter
and run the checks there. Only run JavaScript you wrote or reviewed.
Use **Open replay** in the browser for race files.

```sh
node starter/check.mjs --all --keep
```

For a final test, choose lesson 6 in the browser and open the new race
after the application question. Identify the first tick where the two
screens differ and explain the delay. Export the recording, reopen it
and check the finish.
