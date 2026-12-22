# Lesson 13 review

Lesson source SHA-256 is `1a8e22589ccc96e02f438f0f632b3723bddba2362e0b5ba89c8921785e36f7d6`. The five cloud clusters are synthetic. Their two measured candidate chains stand in for the workshop ranker's search over combinations of steps.

## Source and behavior checks

| Workshop source | What the replay tests |
| --- | --- |
| `scoped_objective.py` | Including a foreign queue makes the fitted penalty pick the slower plan on E. A per-node capacity check on owned queues selects the expected plan for all five clusters. A 30 ms stall cap admits 12 workers. Messaging overhead above 0.5 ms rejects the allocation. |
| `transient_guard.py` | Startup and a wide interval leave the recent history intact. A reliable but unconfirmed slowdown consumes a slot. A hard invariant failure bypasses the window. |
| `apply_repair_ledger.py` | Two serialization defects keep their case IDs and contribute zero training rows. Checking coupled fields catches an unchanged timeout without evidence of recomputation. The raw-row exercise requires explicit evidence of a successful alternative or a different verified target. The workshop's classifier defaults a missing alternative-success flag to true. |
| `fast_hist_gbdt.py` | Subtraction matches a separate row scan for gradient, curvature and count with either child as the smaller side. Signed gradients and an empty bin are included in the milestone. |
| `binary_stage.py` | The binary calibration code uses group folds. The exercise illustrates the shared UTF-8 SHA-256 mapping with five folds and the workshop default salt. The calibration code supplies its own salt and fold count. |

## Learner experience

A fresh reader saw the opening without its title or earlier lessons. They chose the 2 ms run and identified the handoff to storage. The first wording left them wondering whether stopping a job killed storage too. The revised opening asks when the individual stage can stop. A second reader could name the stage, the consequence and their first action.

Independent whole-lesson reads led to an explicit naive rollback rule, a concrete candidate for the binary include-or-skip decision, and a signed-bin prediction. Readers computed the guarded result for a new interval of 60 to 140 and explained why held readings preserve earlier hits. The final reader caught the review control, reported zero undefined lesson terms and carried the ownership rule to a new six-request queue. They calculated scores of 14 and 6 for the old rule and chose the 2 ms batch under the scoped rule. These were AI diagnostics. Human learner transfer remains unmeasured.

Technical review found three disconnects between the lesson and the simulator. The history now names both policy outcomes beside each attempt, the defect log includes the replay IDs, and the embedded return links target the parent reader. The starter gives the output codes the milestone tests. These changes address `sequencing-06`, `feedback-02`, and `assessment-09`.

The reader opening, simulator controls and two SVGs were inspected at 390 px and 1280 px in Chromium using locally inlined assets. Later copy edits clarified the sensor confirmation and curvature examples. DOM interaction checks covered first and revised predictions, saved history, both queue rules, rollback, sizing, repair, both histogram directions, fold calculation and the workspace error paths. A loopback HTTP preview was unavailable in the verification environment.

## Reproduction

From the repository root run `node scripts/course-standards.mjs specialist-cascade-lab`. From the course folder run `node tools/selftest.mjs`, `node tools/check-numbers.mjs`, and `node check.mjs all --file reference/solution.mjs`. The reference passes all 13 milestones. Untouched learner functions report the relevant TODO. The 18 SVGs reproduce, each M13 code block has at most four lines and the domain vocabulary check covers 61 learner files.
