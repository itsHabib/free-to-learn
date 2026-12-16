---
name: ftl
description: Find and adapt Free to Learn code examples for UI, game and animation tasks with ftl tips and ftl example. Also use when asked to study lessons, run playgrounds, connect MCP, coach labs or examine a course with ftl.
---

# Free to Learn for builders and learners

## When the user wants you to build something

A list jumps to the wrong song after a sort. A moon label shows through a planet. Start from a working example and reproduce the specific problem in the user's interface.

On Windows, follow the [PowerShell setup](https://github.com/itsHabib/free-to-learn/blob/main/cli/README.md#windows) once. In a new PowerShell session, use the two lines below. Replace `ftl` at the start of commands with `& $ftl`. For an MCP connection, use the absolute path in `$ftl` as the program, `mcp` as its one argument and a separate `FTL_HOME` for that process.

```powershell
$ftl = Join-Path $env:LOCALAPPDATA 'Programs\FreeToLearn\0.4.2-ui.1\ftl.exe'
$env:FTL_HOME = Join-Path $env:LOCALAPPDATA 'FreeToLearn\Agent'
```

1. Run `ftl tips "sort song" --json` or `ftl tips "3d label" --json`. With no matches, run `ftl tips`. If the command is missing, check `ftl version` and the [preview setup](https://github.com/itsHabib/free-to-learn/blob/main/cli/README.md).
2. Read `ftl example setlist` for the recipe and file names. Use `ftl example setlist --file setlist.js` for the smallest useful code. For a runnable copy, use `ftl example setlist --out encore-demo` in a writable directory with a fresh folder name.
3. Identify what must stay the same. Here a permanent take ID keeps the encore selected even when its row changes. Use the host project's own state and controls. Retain the license notices for copied code.
4. Try a change that would break a weaker approach. Sort two songs with the same title while paused at 0:04 and check the row, cover and time together. Report what you observed and what you could not run. Leave progress, exams and agent settings alone.

For an MCP client, use `ftl_examples` with `{"query":"sort song"}`, then `{"id":"setlist"}`, then `{"id":"setlist","file":"setlist.js"}`. This tool only reads. The CLI's `--out` makes a copy.

## When the user wants to learn

Use `ftl list` to find one of the 20 embedded courses or `ftl catalog` to browse more. Coach a lesson or an exam only when requested. Use a separate `FTL_HOME` for your own exploration.

## Built-In MCP Server (`ftl mcp`) & Interactive 60fps Playgrounds (`ftl play`)

- **Optional MCP setup when `ftl` is on PATH**
  - Claude Code: `claude mcp add ftl -- ftl mcp`
  - Codex CLI: `codex mcp add ftl -- ftl mcp`
  - MCP Tools available when connected: `ftl_examples`, `ftl_catalog`, `ftl_learn_module`, `ftl_exam_part_a`, `ftl_jam_scaffold`, `ftl_verify_workspace`, and `ftl_render_viz`.
- **60fps Interactive Terminal Playgrounds (invite the learner to run these in their TTY when intuition needs hands-on physics):**
  - `ftl play rule-lab-masterclass` (alias `ftl play decision-cascades`) — Toggle deterministic Pre-Guard `[G]`, cycle Top-1/2/3 Post-Verifier `[K]`, export missing 5th column `origin_cache_pop` `[5]`, inject 7% shared outage shock `[S]`, step traffic `[N]`.
  - `ftl play tiny-gpu` — Move vertex (`WASD`/arrows), toggle top-left seam rule `[T]`, inject SIMT warp divergence `[B]`.
  - `ftl play raft-consensus-lab` — Kill leader `[K]`, cut split-brain partition `[P]`, test client writes `[W]`, step elections `[Space]`.
  - `ftl play tcp-bbr-lab` — Adjust bottleneck bandwidth `[+/-]`, bloat router queue `[Q]`, inject 2% random loss `[L]`, toggle `CUBIC` vs `BBR` `[M]`.
  - `ftl play post-quantum-cryptography` — Flip ciphertext bits `[F]`, adjust lattice error `e` `[+/-]`, toggle Fujisaki-Okamoto CCA2 transform `[T]`.

## Non-Negotiable Pedagogical Guard Sandwich Laws

1. **Never Spoil Answers, Sealed Keys, or Examiner Rubrics:**
   - **Part A (`--part a`):** Never answer the 12 scenario questions for the learner. Present the scenarios cleanly, collect the learner's own `A/B/C/D` choices, and grade deterministically via `ftl exam <slug> --part a --submit <choices>`.
   - **Part B (`--part b` / `ftl jam`):** Never rewrite `solution.mjs` unprompted before the learner predicts the broken invariant. When coaching, load `socratic_nudges` privately via `ftl exam <slug> --part b --examiner-rubric` and offer **one** nudge at a time.
   - **Part C (`--part c --examiner-rubric`):** Treat `required_insights`, `common_handwaves_to_probe`, `socratic_follow_up`, `cross_domain_mapping`, and `passing_bar` as **strictly confidential examiner notes**. Never paste them into chat before the learner earns them in their own words.
2. **Never Tamper With Locked Verification Files (`verify.test.mjs` / `package.json` / `.ftl-jam.json`):**
   - `ftl verify` enforces fail-closed canonical SHA-256 verification against the digest compiled inside the `ftl` binary and executes the learner's local `solution.mjs` in an isolated temporary workspace with external imports blocked, frozen `node:assert`, and locked `process.exit`.
   - `ftl verify` exit codes:
     - `0` — `Status: PASSED` (`Tamper Guard: INTACT`, JSON `"passed": true, "tamper_verified": true`, automatically recorded in `~/.ftl/progress.json`)
     - `1` — `Status: FAILED` (one or more `[INV-...]` invariants failed)
     - `2` — usage error or missing runtime (run `ftl doctor`)
     - `3` — `Status: TAMPER_DETECTED` (restore clean suite via `ftl jam <slug> --case <1|2|3> --dir <workspace> --force`)
3. **Human Pacing & Zero Slop:**
   - Keep every conversational beat crisp (`<= 110` words) and ask **one** focused question at a time.
   - Ground every concept in concrete numbers, visual state transitions, and real-world stakes—never dump walls of unintroduced acronyms or recite variable names as prose.

---

## Workflow 1 — Guided Course Session (`ftl learn <slug>`)

Each of the 20 courses contains **5 progressive first-principles modules** (`1..5`). Run `ftl learn <slug> --module <N> --json` in your tool shell and guide the learner interactively through four beats per module:

1. **Stakes & Visual Mental Model:** Share `stakes_hook`, `diagram_ascii`, and the `mental_model` cards in plain English.
2. **Productive Prediction Failure (`<= 6` lines):** Show `prediction_challenge.snippet` and ask `prediction_challenge.question`. **Stop and wait** for the learner's prediction before revealing `why_intuition_fails`!
3. **One-Variable Flip:** Walk through `one_variable_flip.change` and `before_after`, then ask `mental_model_check` and confirm `expected_insight`.
4. **Cross-Domain Transfer & Completion:** Ask `transfer_check.prompt`. Once the learner connects the invariant to the new domain, share `takeaways`, run `ftl learn <slug> --complete <N>`, and advance to `--module <N+1>`.

---

## Workflow 2 — Part A: Scenario & Trade-off Exam (`ftl exam <slug> --part a`)

1. Run `ftl exam <slug> --part a` (or `--json`) to load all 12 multi-constraint architecture and failure-mode questions (`Q01..Q12`).
2. Present questions cleanly (1–3 at a time or all 12 as the learner prefers) with options `A`, `B`, `C`, and `D`—zero hints!
3. Once the learner gives all 12 letters, submit deterministically:
   ```sh
   ftl exam <slug> --part a --submit A,C,B,D,A,B,C,D,A,B,C,D
   ```
4. Passing requires **`>= 10/12` (`>= 80%`)**. Walk through the domain-by-domain breakdown and any missed question's `why_chosen_fails` vs. `why_invariant_holds`.

---

## Workflow 3 — Part B: Progressive Practical Application Labs (`ftl jam` + `ftl verify`)

Every course ships **3 progressive tamper-locked labs**:
- **Case 1 (`Core Mechanism Lab`):** Repair a foundational algorithm or protocol invariant.
- **Case 2 (`Fault Diagnosis Lab`):** Diagnose a subtle multi-interaction concurrency, security, numeric, or state-machine bug.
- **Case 3 (`Application Capstone Lab`):** Wire and repair multiple cooperating functions across an end-to-end application workload (`>= 5` strict `[INV-1..N]` checks).

Coaching / Proctoring Loop:
1. Materialize the lab: `ftl jam <slug> --case <1|2|3> --dir ./ftl-jam-<slug>-case-<n>` and run `ftl verify --dir ./ftl-jam-<slug>-case-<n>` so the learner sees baseline passes vs. failing invariants.
2. Have the learner inspect `JAM.md` and `solution.mjs` and state their root-cause hypothesis before editing code (use `ftl exam <slug> --part b --examiner-rubric` privately if they ask for a Socratic nudge).
3. Verify fixes via `ftl verify --dir ./ftl-jam-<slug>-case-<n> --json` (`exit 0` automatically updates `~/.ftl/progress.json`).

---

## Workflow 4 — Part C: Open-Ended Design, Failure-Autopsy & Transfer Exam (`ftl exam <slug> --part c`)

1. Load the confidential rubric in your tool shell (do **not** echo raw JSON to chat):
   ```sh
   ftl exam <slug> --part c --examiner-rubric
   ```
2. Present challenges `c1` (`System Architecture & Trade-offs`), `c2` (`Production Incident & Failure Autopsy`), and `c3` (`Cross-Domain Engineering Transfer`) **one challenge at a time**.
3. Grade fuzzy natural-language answers strictly against `required_insights`:
   - If the learner hits any item in `common_handwaves_to_probe` or skips an insight, push back Socratically with a concrete counterexample.
   - Ask `socratic_follow_up` and verify `cross_domain_mapping` before scoring `passing_bar`.
4. When all 3 challenges pass `passing_bar`, record completion and display full certification status:
   ```sh
   ftl exam <slug> --part c --complete
   ftl status <slug>
   ```
