---
name: ftl
description: Use Free to Learn to adapt a working UI or game example to a project, coach someone through an interactive lesson, or run their chosen FTL practice, lab or assessment.
---

# Free to Learn

For a build request, find a relevant example and apply the useful part in the user's project. For a lesson, leave the prediction and first attempt to the learner. A coding task needs no quiz, exam or progress entry.

## Find the program

Use `ftl version`. The examples below use the [0.5.0-agents.1 preview](https://github.com/itsHabib/free-to-learn#install-ftl). In the folder with the extracted program, use `./ftl` on macOS or Linux and `.\ftl.exe` in PowerShell. If you followed the [Windows guide](https://github.com/itsHabib/free-to-learn/blob/main/cli/README.md#windows), use the lines below in a separate PowerShell session for your agent. Leave the learner’s shell unchanged. Replace `ftl` in later commands with `& $ftl`.

```powershell
$ftl = Join-Path $env:LOCALAPPDATA 'Programs\FreeToLearn\0.5.0-agents.1\ftl.exe'
$env:FTL_HOME = Join-Path $env:LOCALAPPDATA 'FreeToLearn\Agent'
```

Keep the learner's progress separate from agent demonstrations. For their lessons, run `ftl status` and note the progress file it shows. Open a separate shell with a fresh temporary `FTL_HOME` for demonstrations. Check that `ftl status` points to a different file. Close that shell when done. Check `ftl status` again in the learner’s shell before recording progress. Do not send project files to another service without permission.

## Repair one visible problem

A second tap makes an underline jump. The first slide hasn't finished. Which point on the screen must stay still at the instant of the tap?

1. Run `ftl tips "animation jump" --pattern --json`. If results tie, choose the closest symptom or narrow the search. With no match, use `ftl tips` for all 42 examples. With an ID, go straight to `ftl example radio-dial --pattern`.
2. Read the rule, the small function and the worked result. The underline moves at constant speed from 10 to 110 pixels. At 40% it's at 50. The next move must start at 50. Find the equivalent state, event, clock and units in the user's code.
3. For more detail use `ftl example radio-dial --file rule.js`, or read `SKILL.md` in place of `rule.js`. To compare a worked change, use `ftl example radio-dial --edited --file app.js` to change the start from 90 to 94 MHz. Halfway through an 800 ms linear move to 106, the needle moves from 98 to 100 MHz. The jump at 400 ms shrinks from 8 to 6 MHz. Read the specific file that changed before transferring a technique.
4. To try it, run `ftl example radio-dial --out dial-study` in a writable location and open `index.html` in that new folder. Compare **Old target** (it jumps) with **Live needle** (it continues from the current point). With easing, sample the actual eased position before starting the next move. `node check.mjs` checks the original. For a second copy, use `--edited --out dial-edit`. Deliberate changes can alter the checks' expected values.
5. Apply the decision in the target's own components. Keep existing layout, styles and unrelated behavior intact. Carry over attribution for borrowed material. Check a tap at 70%, a reversal and a tap after the move ends. Report what changed, what you saw and what you couldn't verify.

| Symptom | Example | What to check |
| --- | --- | --- |
| A narrow screen crops a model | `airship-frame` | Keep the nose and tail visible as width changes. |
| The wrong label stays visible | `orrery` | Rotate until the planet blocks the moon. |
| Every detail demands attention | `moonrise` | Before departure lead with the leave time. At the lookout lead with setup. |
| Sorting switches the current song | `setlist` | Pause the encore at 0:04, sort and check the same take, time and cover. |
| A brief tap is lost | `lantern-hop` | Try a tap just before landing. |
| A deleted item takes keyboard focus with it | `cocoa-focus` | Delete the last item using only the keyboard. |

## Give a smaller model one job

Give it the existing function signature, allowed file, units, a worked example, a boundary case and the required output form. Keep display code and unrelated arithmetic with the host. Review the returned function before trying it. Use the separate working copy for checks.

- Run `ftl example moonrise --file HANDOFF.md` for Encore, a concert schedule that applies the same priority rule as the moonrise page. The app computes the times to sing, pack up and close the hall. The helper decides only the order in which to show them. The crew needs the packing time first. The singer needs the song start first. Extend the song and check both views. The worked answer includes the original request and saved reply.
- Try `branch-posters` for competing edits, `radio-dial` for an interrupted slide or `night-tram` for motion at different frame rates. Each includes `HANDOFF.md` and a `workshop.html` where **Your file** runs the local function. `ftl example radio-dial --file NEXT.md` is a separate project brief.
- For a Model Context Protocol (MCP) connection, set the client to launch the absolute path of the FTL program with the single argument `mcp` over `stdio`. Use the read-only `ftl_examples` with `{"query":"animation jump","file":"PATTERN.md"}` or `{"id":"radio-dial","file":"HANDOFF.md"}`. Export files with the CLI. `ftl mcp --inspect` lists tools and write access.

## Coach one decision

Use `ftl list` for 22 local packs, `ftl catalog` for the directory and `ftl info agent-team` for the browser link and first terminal lesson. Each pack has five terminal modules. Browser notes and terminal progress are separate.

- For roles and handoffs, use `ftl play agent-team --no-open`. For branch history and pull requests, use `ftl play git --no-open`. Use `ftl play git-lab --no-open` for the visual merge exercise and `ftl play jobs --no-open` for the four workshops.
- Give the learner a link in the language they choose. For example, `ftl play git --lang hi --no-open` points to the Hindi course. `ftl play agent-team --lang zh-Hans --no-open` points to the Simplified Chinese guide. The other draft tags are `bn`, `ta`, `te`, `ur`, `zh-Hant`, `es`, `ar`, and `pt-BR`. Describe these as AI translations of the Git course or the shorter Agent Team guides. English is the original. The terminal material is in English.

1. Run `ftl learn agent-team --module 1 --socratic --json`. Show the situation and diagram. Ask for a prediction. Wait. Then run the same command without `--socratic` to get the explanation. Change one input and ask what would happen. Use `ftl learn agent-team --complete 1` only after the learner has demonstrated the idea and wants it recorded.
2. Run `ftl practice agent-team --question 1 --json`. Present options in A, B, C order. Wait for the learner's actual choice, then repeat with `--answer LETTER` using that letter. Add `--assisted` if you gave help. A wrong choice returns feedback and exit code 1. Use that feedback and allow a retry.
3. Use `ftl status agent-team` for attempts and the next unanswered question. Agent Team has 24 practice questions. Wildlife Tracker (`interface-studio`) has 12. Practice is separate from an exam.

## Only when the learner asks for assessment

- **Part A**. Use `ftl exam <slug> --part a --json`. Collect the learner's own 12 answers before submitting their comma-separated letters with `--submit`. Give no hints during the attempt. Ten correct passes. Discuss the returned explanations afterwards.
- **Part B**. Use `ftl jam <slug> --case 1 --dir <new-folder>` and `ftl verify --dir <folder> --json`. Have the learner predict a cause, edit `solution.mjs` and verify again. Leave tests, manifests and package files intact. A passing check records progress. Exit 1 means a failed check, 2 a usage or runtime error, and 3 a modified verification suite. Use a fresh folder for recovery and preserve the learner's work. Repeat for cases 2 and 3.
- **Part C**. Present the three challenges from `ftl exam <slug> --part c` one at a time. Ask the learner to reason before consulting `--examiner-rubric`. Keep the rubric out of the conversation. Ask for missing evidence with a concrete counterexample. Record `--complete` only when all three responses meet the criteria. Use `ftl status <slug>` to report the result.
