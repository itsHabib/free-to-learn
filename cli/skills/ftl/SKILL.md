---
name: ftl
description: Use Free to Learn (FTL) to borrow a working local UI or 3D game example for a project, coach a learner through a course, or run the learner’s chosen practice or exam.
---

# Free to Learn

For a build request, find a relevant example and implement the useful part in the requested project. For a learning request, leave the prediction and the first attempt to the learner. A demo request can stay in a fresh example folder.

Use the learner’s local copy. In the extracted folder, replace `ftl` in the commands below with `.\ftl.exe` in PowerShell or `./ftl` on Mac. From another directory use the absolute path. In PowerShell, use `&` before a quoted executable path. `ftl version` identifies the edition. `ftl play school` opens the Studio browser and runs until stopped. The school also opens directly from `School/index.html`.

## Borrow a technique

Start with the visible failure. For example, an interrupted animation jumps forward when someone taps a second time.

```sh
ftl tips "animation jump" --pattern --json
```

- This prints one matching ID and pattern. If several tie, narrow the symptom or pick the example whose problem fits. `ftl example radio-dial --pattern` uses that ID directly. Read the code, its printed result and its assumptions. State the matching symptom in the target. Check units and the rule on a concrete input before you change anything. If it does not fit, try a different symptom or inspect the implementation.
- Keep the target’s own layout, events and style. Change the narrowest decision that controls the failure. For example, a line at 40% from 10 to 110 is at 50. A second tap must start there. Repeat at 70% and in reverse. Report the values you saw. Keep predictions distinct from observed results.
- If you need more context, `ftl example radio-dial` lists files. Use `--file rule.js` for the implementation or `--file SKILL.md` for the full guide. To inspect a worked edit, use `ftl example radio-dial --edited --file app.js`. The change starts the first move at 94. At 400 ms the needle should be at 100. Restarting at the old target of 106 creates a 6 MHz gap.
- To run the original, use `ftl example radio-dial --out dial-study` from a writable project directory. Choose a new path outside the installation. Open `index.html` and compare the broken and repaired settings at the same input. With Node.js 22 or later, run `node check.mjs` in that original copy. With `--edited --out dial-edit` the starting conditions change. Use the guide's visual check on that version.
- Carry the rule into the target using its existing conventions. For a progress slider, sample its current position at the interruption before setting the next target. Keep the project's components, units, timing and artwork. Verify a second input the guide did not show. Compare a wide and narrow screen, input methods and reduced motion where relevant. Report the observed change, relevant files and anything unverified.
- If only a browser copy is available, `School/examples/<id>/` contains the same guide and source. Preserve license notices when reusing code. Keep project data local and respect the scope of the original task.

For a crowded screen, `ftl tips "visual hierarchy" --pattern` shows how the same facts serve two readers. Check whose decision comes next. Keep that label and value together and first in the reading order. Give the pair the most space. Group the secondary facts. Try a second role and a long label at a narrow width. If the answer has the right numbers but buries the next action, the job is still open.

If you are writing a brief for another agent, send one responsibility with the existing interface, units, a known result and a boundary case. Include the short pattern. Leave the surrounding page and unrelated files with their owners. In `radio-dial`, `night-tram`, `branch-posters` and `moonrise`, use `ftl example ID --file HANDOFF.md` for a complete one-function job. No tools or project files are needed to answer. Ask for the replacement alone. Read the returned lines and check the result on an input you kept back. Use `workshop.html` in a fresh copy to show the change. Studio opens all four workshops at `ftl play jobs` and the Git poster at `ftl play git`.

If a helper still gets a small job wrong, look for separate decisions inside it. In the concert example the same model put the singer’s time first for the crew twice. The page can calculate all three times itself. Give the helper just the role and the three values and ask for the reading order. Try a new song length and a different closing time. Reuse that division of work when something in your own project already calculates the right values.

When the learner wants a new assignment, try `ftl example radio-dial --file NEXT.md`. It asks for a concert guide with a sliding underline. Ask the learner to predict where a tap at 40% will put the line. Repeat at 70%. Each example has its own brief and a visible check. A real project request takes precedence over the practice assignment.

For a camera fit try `airship-frame`. For a label hidden by a moving object try `orrery`. For a dropped input try `lantern-hop`. For keyboard focus after a deletion try `cocoa-focus`. Use `ftl tips` with no query for the full list.

## Teach one decision

Use `ftl catalog` for the directory, `ftl list` for the 25 embedded packs and `ftl info <slug>` for a specific course. Each pack has five terminal modules. These commands open the longer browser projects.

| Project | Browser command | A question to ask |
| --- | --- | --- |
| `agent-team` | `ftl play agent-team` | Two seats go with one click. How will you know a second guest can book? |
| `interface-studio` | `ftl play interface-studio` | Where will the fox appear when the screen gets narrow? |
| Night Owl Film Club | `ftl play cinema` | Which showing did the two tickets actually book after sorting? |
| Updraft | `ftl play updraft` | Help two friends find the new entrance. Extract `School/updraft/direct-a-screen.zip`. Compare `look.js` with the guide and open the rehearsal project for a second design. |
| Night Parade | `ftl play parade` | At main power 40, can a turned mask hide the broken lamp? Compare both ideas facing forward. |
| Pip’s Midnight Mail | `ftl play midnight` | A courier touches two letters. Does each touch earn one point? |
| `ocean-lab` | `ftl play ocean` | Two boards are equally high. Which will clear the edge? |
| `specialist-cascade-lab` | `ftl play workshop` | Which missing clue is worth a question? |
| `replay-booth` | `ftl play replay-booth` | Which clock should settle the finish? |
| `living-coast` | `ftl play living-coast` | Which neighbours can change the fish’s turn? |

1. For example, run `ftl learn agent-team --module 1 --socratic --json`. Show the situation and diagram. Ask for a prediction before running the command without `--socratic` to get the explanation. Change one input, compare the learner's prediction with the result and ask where the rule would apply elsewhere.
2. Agent Team has 24 practice questions and Interface Studio has 12. Run `ftl practice agent-team --question 1 --json`. Give the choices in order, A through C. After the learner chooses, add `--answer LETTER` with their actual choice. Add `--assisted` if they used help. A wrong response returns exit 1 with JSON feedback. A failed save reports an error. Check the output.
3. Use `ftl status agent-team` after practice for the attempt count and first unanswered question. Earlier attempts survive a retry. Practice does not count towards the exam. Start the harder project with `ftl play soundcheck`, compare decisions in `ftl play reply` or use `ftl play post` to train a small mail sorter.
4. Use `ftl learn <slug> --complete N` only when the learner is ready. Opening a lesson may record a view. Browser notes and terminal progress are separate. Preserve the learner’s `FTL_HOME`. For demonstrations and automated checks, set a temporary `FTL_HOME` in a separate process before the first command.

## When the learner requests an assessment

- **Part A.** Load `ftl exam <slug> --part a --json`. Collect the learner’s own 12 answers before submitting the comma-separated A–D letters with `--submit`. Passing takes 10 correct. Discuss the returned explanations. Keep grading keys out of the lesson.
- **Part B.** Use `ftl jam <slug> --case 1 --dir <new-folder>` for the first of three cases. Inspect the initial result with `ftl verify --dir <folder> --json`. Have the learner predict a cause before editing solution.mjs. Offer one hint if requested. Keep the checks and metadata intact. A pass records progress. Exit 1 means a failed check, 2 suggests checking the command and `ftl doctor`, and 3 means verification files differ. Preserve the learner’s edits and make a fresh workspace if needed. Verify only trusted exercises.
- **Part C.** Present the design, diagnosis and transfer challenges from `ftl exam <slug> --part c` one at a time. Ask for reasoning before using `--examiner-rubric`. Probe vague claims with a changed input. Give feedback on the learner’s actual explanation. The program does not grade prose. Use `--complete` only when all three pass and the learner wants to record it.

## If an agent connection is already available

`ftl mcp --inspect` lists tools and write access. The examples tool is read-only. For one pattern call `ftl_examples` with `{"query":"animation jump","file":"PATTERN.md"}`. For a known ID use `{"id":"radio-dial","file":"PATTERN.md"}`. For a complete small task request `{"id":"radio-dial","file":"HANDOFF.md"}`. To see source request `{"id":"radio-dial","file":"rule.js"}` or `{"id":"radio-dial","file":"app.js","edited":true}`. Use `ftl_catalog` for course selection. Studying modules, grading answers, creating lab folders and verifying files can write local state. Use those tools only within the requested work. A local program path and a single `mcp` argument start the server. A one-off study can use the terminal without changing any agent settings.

## Create your own course (`ftl author`)

Use `ftl author init <slug> [--template book-lab|chalkboard-seminar]` to scaffold a declarative course, `ftl author check <dir>` to run the Direct-Teaching Anti-Slop Compiler Gate, `ftl author build <dir> --out <dir>/dist` to compile a standalone offline `#FAF8F4` interactive course (isolated `Blob` Web Worker, zero `'unsafe-eval'`), `ftl author cold-read <dir>` to emit a blind cold-reader transfer packet, and `ftl author serve <dir> --port 8765` for live-reload preview. For the full course-authoring workflow, use the paired `ftl-course-creator` skill installed by `ftl skill install`.
