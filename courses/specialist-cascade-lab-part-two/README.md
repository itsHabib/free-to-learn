# Beyond Visual Patches: 5 Cascade Architectures & How to Combine Them

**Cascading is the act of abstaining and escalating to higher intelligence or heavier compute.** Rather than treating advanced techniques as five disconnected tricks, this course organizes and wires them around the **three questions every cascade must answer**:

1. **What does the fast tier SEE? (*Input Representation* — sibling of Part 1's `16x16` patch):**
   - **Multi-Scale Pyramid Patches (`M3`):** Combines `64x64 -> 16x16` pooled context with a `16x16` local contact zoom (`512` values vs `4,096`) when both `1`-cell pin contact and `28`-cell bottlenecks matter.
2. **How does the fast tier know WHEN to abstain? (*Abstention & Escalation Triggers*):**
   - **Committee Disagreement Gate (`M1`):** Three tiny diverse views vote; a `2-to-1` split (`variance >= 0.12`) abstains on shifted `0.94` blind spots.
   - **Nearest-Twin `k-NN` & Failure-Twin Check (`M2`):** Far from training anchors (`dMin > 0.38`) abstains on unseen geometry; matching a logged `failure_twin` (`dMin <= 0.14`) applies a verified hot-patch in `0 ms` without retraining.
3. **WHAT higher intelligence does it escalate to, and in what order? (*Cascade Topologies*):**
   - **Budgeted Simulator Lookahead (`M4`):** Escalates uncertain border cases to a `3.0 ms` deterministic `4`-step rule rollout as **Tier 2** before ever calling a `900 ms` Tier 3 Teacher — proving higher intelligence can be exact simulation, not just a bigger neural model.
   - **Speculative Draft-and-Verify (`M5`):** Parallelizes multi-step cascades — a `2.0 ms` drafter proposes all `8` bus steps, a `1.5 ms` parallel verifier checks all `8` in one pass, keeps clean prefix `0..5`, and splices only step `6` (`7.2x` faster).

## Hands-On Project Milestones (`workspace/starter.mjs`)

Initialize your workspace and grade each milestone offline in Node 22+ with zero external packages:

```sh
node lab.mjs start                 # initialize workspace/starter.mjs
node check.mjs m1                  # M1 [When to Abstain]: Committee Gate (0/8 -> 8/8 shifted caught)
node check.mjs m2                  # M2 [When to Abstain]: k-NN Novelty + 0 ms Failure-Twin Hot-Patch
node check.mjs m3                  # M3 [What Fast Tier Sees]: 64x64 + 16x16 Pyramid (6/12 -> 12/12)
node check.mjs m4                  # M4 [Cascade Topology]: 3 ms Simulator Tier 2 (17/20 local, < 15 ms)
node check.mjs m5                  # M5 [Cascade Topology]: Speculative 8-Step Draft & Verify (7.2x)
node check.mjs m6                  # M6 [Composition]: 60-Board Pareto Cascade & Ablations (60/60, 2.43 ms)
node workspace/check.mjs all       # run all 6 milestones from workspace/
```

Compare your work anytime against `reference/solution.mjs` (`node check.mjs all --file reference/solution.mjs`).

## Lessons & CLI Walkthrough

1. **Committee Disagreement Gates** (`lessons/01.md`): Run `node lab.mjs committee c-201` to see why a single `0.94`-confidence specialist triggers `ERR_SIGNAL_RINGING` on glare-shifted boards while a 3-view committee splits `2-to-1` (`variance: 0.224 >= 0.12`).
2. **Nearest-Twin Memory and Failure-Twin Guards** (`lessons/02.md`): Run `node lab.mjs knn n-304 f-118` to catch novel `3-to-0` agreement (`dMin = 0.73 > 0.38`) and hot-patch recurring corner-via resonance (`f-118`, `f-119`) in `0 ms`.
3. **Multi-Scale Pyramid Patches** (`lessons/03.md`): Run `node lab.mjs pyramid p-402` to inspect why a `16x16` fine crop misses a vertical power bar `28` cells away while `4x4` context pooling + `16x16` contact zoom (`512` values vs `4,096`) solves `12/12`.
4. **Budgeted Simulator Lookahead** (`lessons/04.md`): Run `node lab.mjs lookahead --budget-ms 15` to see a `4`-step deterministic rollout across `3` candidates resolve `17/20` (`85%`) uncertain border cases in `3.0 ms` (`$0` API cost).
5. **Speculative Draft and Parallel Verify** (`lessons/05.md`): Run `node lab.mjs speculative plan-801` to watch an `8`-net bus draft (`2.0 ms`) + parallel check (`1.5 ms`) keep prefix `0..5`, splice step `6`, and finish in `445 ms` vs `3,200 ms` (`7.2x` speedup).
6. **Selecting and Composing Cascade Architectures** (`lessons/06.md`): Run `node lab.mjs ablate` and `node lab.mjs compose c-201` to map each mechanism to the three cascade questions, hit `60/60` safety at `1.7%` Teacher calls (`2.43 ms`), and expose `18.53 ms` redundant gate bloat.

## Interactive Browser Workbench

Serve `courses/specialist-cascade-lab-part-two/` over local HTTP (`python3 -m http.server`) and open `public/index.html` for the 6-lesson reader or `bench/index.html` for the interactive Cascade Composer & Ablation Bench.
