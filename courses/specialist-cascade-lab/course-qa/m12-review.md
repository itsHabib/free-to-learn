# Lesson 12 QA Review — 2026-12-01

## Run contract

- Scope: Lesson 12, its three figures, M12 workspace/checker, Act III workbench, and 12-lesson regression surfaces.
- Audience: software engineers comfortable with JavaScript and basic ML terms, new to conformal prediction, listwise ranking, and off-policy evaluation.
- Candidate identity: `lessons/12.md` SHA-256 `842e03c5c42744b237b1828460d9ee5ab71bb3a4b5f63c98a1f01ca759e8f719`; `model-m12.mjs` SHA-256 `006860b3a407b873803cc8ffc365a7781b23d7370607c2b31a6dcff44f28f095`.
- Roles actually run: source-aware integration lead, fresh blind cold reader, independent technical reviewer, and pixel/interaction reviewer at phone and desktop widths.
- Ground truth: `workshop/conformal.py`, `workshop/listwise_gbdt.py`, and `workshop/off_policy.py` from the supplied Workshop 4.0 checkout.

## Coverage ledger

| Unit or surface | Outcome / claim | Teaching / editorial | Assessment | Visual / access | Behavior / evidence | Next work |
| --- | --- | --- | --- | --- | --- | --- |
| Opening | Distinguish policy failure from status-quo anchoring | Inspected; fresh opening diagnostic identified the situation, stakes, and first action | Prediction is committed before feedback | Inspected at 390x844 and 1280x900 | First action at 120 words; no clipped opening | Human first-screen check remains pending |
| Group-equal conformal sets | Equal group mass, dynamic 1/3/0 sets, conservative fallback | Inspected against `conformal.py`; `planning-10`, `sequencing-06`, `prose-02` met | Two finite quantiles, changed alpha, infinite fallback, and a hard-coded negative control | SVG and interactive states inspected | Reference, numeric checker, and negative control passed | A full derivation of the finite-group correction is outside this milestone |
| Multi-valid listwise objective | Keep legality pressure and charge zero preference loss to verified ties | Inspected against `listwise_gbdt.py`; term-to-code mapping repaired | Changed logits/config, chosen-clean precedence, conflicting illegal label, and exact constants checked | Tie-aware and forced-winner states inspected; result is live-announced | `0.000/1.002` preference and `1.666` legality verified | Full GBDT fitting is intentionally not learner work in M12 |
| DR off-policy evaluation | Separate anchoring from objective reward with a randomized 10% control | Inspected against `off_policy.py`; synthetic scope and limits are explicit | Observed-only rewards, changed reward, invalid propensity, manual DR arithmetic | Prediction, control share, rates, and lift inspected | 100/1000 control, 82/18 suggested arm, 0.78/0.60, +0.18 | Human or live-service effects remain untested |
| Workspace and checker | Learner functions drive browser evidence and resist constants | Technical review and source inspection complete | Untouched starter fails cleanly; reference passes 12/12; constant calibrator rejected | Exact TODO fallback is visible and announced | Workspace calibration now feeds the workspace set builder | None in scope |
| Course regression | All M1-M12 surfaces remain valid | All lessons scanned together; `0` prose FIX hits | Reference passes 12/12; selftest 7/7 | Act III plus updated reader/tab semantics sampled | Standards pass with 0 violations; 16 figures reproduce | Earlier lessons were regression-checked, not re-audited in full |

## Review findings and dispositions

- The first cold diagnostic found unexplained routing roles and notation. The opening now defines the router, promotion gate, fixed Top-2, all formula symbols, workspace labels, and policy overlap (`sequencing-06`, `prose-04`).
- The first technical review found oracle outcomes, zero DR residuals, a hard-codeable checker, an unsafe conformal fallback, missing chosen-clean precedence, and a browser disconnected from learner code. Each was repaired and the exact-current technical reread returned PASS.
- The visual review found an iframe that only grew, incomplete tab semantics, and unannounced ranking/workspace status. The iframe now shrinks, tabs use roving focus and labeled tabpanels, and dynamic status uses polite live regions (`accessibility-01`, `visuals-08`). Exact-current phone and desktop review returned PASS.
- The formal cold read after repairs caught its planted control, stated the mechanism correctly, reached the end, and reported zero undefined terms. Its requests for a longer conformal derivation and a fully worked DR row are useful depth extensions, not blockers for the stated objective-computation milestone.

## Executed evidence

- `node courses/specialist-cascade-lab/tools/check-numbers.mjs`
- `node courses/specialist-cascade-lab/tools/selftest.mjs`
- `node courses/specialist-cascade-lab/workspace/check.mjs all --file courses/specialist-cascade-lab/reference/solution.mjs`
- `node courses/specialist-cascade-lab/lab.mjs workshop4`
- `node courses/specialist-cascade-lab/tools/figures.mjs --check`
- `node scripts/course-standards.mjs specialist-cascade-lab`
- `node scripts/course-prose.mjs courses/specialist-cascade-lab/lessons/*.md`
- `node courses/specialist-cascade-lab/check.mjs m12 --file /tmp/m12-hardcoded-calibrator.mjs` (expected failure)

## Limits and readiness

This evidence supports implementation, internal consistency, rendered behavior, and a fresh AI clarity diagnostic. It does not establish human learning, retention, physical-device screen-reader behavior, or real operator lift. Arrow/Home/End tab behavior was source-verified because synthetic key dispatch was unavailable. The lesson is ready for a target-learner trial; it is not evidence that transfer has occurred.
