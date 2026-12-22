# Specialist Cascade Lab: Rule Guards to Composed Multi-Tier Cascades

At a parcel desk, a quick model can print an ordinary label while the slower planner handles a customs return. Which parcels can you hand to the fast model without losing a delivery or overspending the postage budget?

Open the [Watch & Poke studio](public/index.html) and predict what happens to the next parcel. Then use the [five-rung coding project](AGENT-TRACK.md) to check the proposed route, catch a leaked test case, and replay a whole shift against two simple alternatives. The five short films (`films/shorts-ladder/`) introduce the decisions in order.


## Three ways in

1. **5-Step Watch & Poke Studio:** Open `public/index.html` (or `/specialist-cascade-lab.html`) to predict and test hard guards, abstain gates, failure-twin patches, and end-to-end replay.
2. **Interactive Lessons (21 milestones, M1–M21):** Implement `workspace/starter.mjs` across Act I (`M1–M5`), Act II (`M6–M11`), Act III (`M12–M13`), Act IV (`M14–M17`) and Act V (`M18–M21`). Start with `node check.mjs m1`.
3. **5-Rung Agent Track:** [`AGENT-TRACK.md`](AGENT-TRACK.md) and [`agent-track/`](agent-track/README.md). Build and audit a parcel-dispatch cascade with your coding agent (`cd agent-track && node --test test/*.test.mjs`).

## Take the circuit-board challenge

Build a specialist cascade in `workspace/starter.mjs` across **21 hands-on milestones (`M1–M21`)** across five acts.

- **Act I — Core Cascade Foundations (`Lessons 01–05`, `M1–M5`):** Move from unguarded neural guesses to a `< 10 KB` zero-dependency edge cascade with `100%` verifier parity.
- **Act II — Deepening the 3 Cascade Questions & Composing Systems (`Lessons 06–11`, `M6–M11`):** Wire every advanced cascade mechanism around the three questions every cascade must answer:
  1. **What does the fast tier SEE? (*Input Representation*):** Multi-Scale Pyramid Patches (`M8`) pairing `64x64 -> 16x16` pooled context with `16x16` local contact zoom (`512` values vs `4,096`).
  2. **How does the fast tier know WHEN to abstain? (*Abstention & Escalation Triggers*):** Committee Disagreement Gate (`M6`) for `0.94`-confidence glare shifts, plus Nearest-Twin `k-NN` & `0 ms` Failure-Twin Hot-Patches (`M7`) for unseen geometry and recurring faults.
  3. **WHAT higher intelligence does it escalate to, and in what order? (*Cascade Topologies*):** Budgeted Simulator Lookahead (`M9`) as a `3.0 ms` deterministic Tier 2, Speculative 8-Step Draft & Parallel Verify (`M10`) for `7.2x` speedup, and Pareto Composed Cascade + Ablations (`M11`).
- **Act III — Calibrated Decisions & Evaluation (`Lessons 12–13`, `M12–M13`):** Replace fixed Top-2 output with group-equal conformal sets, preserve objective ties with a two-margin listwise loss, and recover policy lift with doubly-robust evaluation plus a `10%` no-suggestion control. Then diagnose a cloud rollout by tracing queue ownership, sensor timing and training labels.
- **Act IV — Inside Specialist Workshop: Cloud Auto-Scaling & Production Fleet Control (`Lessons 14–17`, `M14–M17`)**. Decide when to start extra service copies, keep a human outage fix intact and spend a limited number of load tests.
- **Act V — Inside Specialist Workshop: Policy X-Ray, Pipeline Ceilings & Proof-Carrying Evaporation (`Lessons 18–21`, `M18–M21`)**. Partition branching rules into finite equivalence cells to repair priority cliffs, locate lost upstream pipeline signals, seal contract checks with planted mutants across four compiled targets (`.mjs`, `.py`, `.go`, `.h`), and evaporate a `180 ms` solver into a `0.05 ms` tree guarded by an exact Fisher live canary.

Every check, CLI probe, and browser simulator runs offline in Node 22+ with zero external packages.

## Hands-On Project Milestones (`workspace/starter.mjs`)

Initialize your workspace and grade each milestone with targeted misconception hints:

```sh
node lab.mjs start                 # initialize workspace/starter.mjs
node check.mjs m1                  # Act I M1: Constraint Guard (22/24 violations -> 0/24)
node check.mjs m2                  # Act I M2: Decision Tree + Margin Abstention (0.04 ms vs 51/49 traps)
node check.mjs m3                  # Act I M3: 16x16 Spatial Patch + GRPO & Diagnostic Repair (14/24 -> 23/24)
node check.mjs m4                  # Act I M4: Self-Shrinking 3-Tier Cascade (100% -> 4% -> 0% Oracle)
node check.mjs m5                  # Act I M5: < 10 KB Zero-Dependency Edge Compiler (100% parity)
node check.mjs m6                  # Act II M6 [When to Abstain]: Committee Gate (0/8 -> 8/8 shifted caught)
node check.mjs m7                  # Act II M7 [When to Abstain]: k-NN Novelty + 0 ms Failure-Twin Hot-Patch
node check.mjs m8                  # Act II M8 [What Fast Tier Sees]: 64x64 + 16x16 Pyramid (6/12 -> 12/12)
node check.mjs m9                  # Act II M9 [Cascade Topology]: 3 ms Simulator Tier 2 (17/20 local, < 15 ms)
node check.mjs m10                 # Act II M10 [Cascade Topology]: Speculative 8-Step Draft & Verify (7.2x)
node check.mjs m11                 # Act II M11 [Composition]: 60-Board Pareto Cascade & Ablations (60/60, 2.43 ms)
node check.mjs m12                 # Act III M12: Dynamic Sets + Tie-Aware Ranker + DR Evaluation
node check.mjs m13                 # Queue ownership, guard decisions, label selection and sibling bins
node check.mjs m14                 # Preflight and filter bounds
node check.mjs m15                 # Service claims and draft choices
node check.mjs m16                 # Startup replay and ownership
node check.mjs m17                 # Load tests and holdout reads
node check.mjs m18                 # Finite-cell policy X-Ray and monotone repair
node check.mjs m19                 # Pipeline information ceilings and ID quarantine
node check.mjs m20                 # Sealed contract mutants and 4-target proof bundle
node check.mjs m21                 # Occam evaporation ladder and Fisher drift canary
node workspace/check.mjs all       # run all 21 milestones from workspace/
```

Compare your work anytime against `reference/solution.mjs` (`node workspace/check.mjs all --file reference/solution.mjs`).

## Lessons & CLI Walkthrough

### Act I: Core Cascade Foundations (`Lessons 01–05`, `M1–M5`)

1. **The Unmasked Specialist Trap** (`lessons/01.md`): Run `node lab.mjs guard b-104` to expose the `1`-cell clearance short (`ERR_CLEARANCE_SHORT`), then implement `M1` (`maskLegalActions` + `verifyRoute`) to drop hard violations from `22/24` to `0/24`.
2. **Breaking the 14/24 Retry Stall** (`lessons/02.md`): Run `node lab.mjs counterfactual` to see why behavioral cloning stalls at `14/24`, then implement `M3` group-relative rewards `(r - mean) / std` and diagnostic repair (`20/24 -> 23/24`).
3. **The Self-Shrinking Three-Tier Cascade** (`lessons/03.md`): Run `node lab.mjs cascade` and implement `M2` (`tier0TreePredict`) + `M4` (`decideCascade` + distillation), shrinking Oracle Teacher calls down to `0%` at `24/24` verified routing.
4. **Spatial Patches and Walk-Forward Splits** (`lessons/04.md`): Run `node lab.mjs patch-compare` to break identical-averages aliasing with `16x16` patch descriptors (`50% -> 0%` error) and audit walk-forward splits.
5. **Compiling a Zero-Dependency Edge Cascade** (`lessons/05.md`): Run `node lab.mjs compile-edge --verify` and implement `M5` (`compileEdgeModule` `< 10 KB` JS with `100%` parity).

### Act II: Deepening the 3 Cascade Questions & Composing Systems (`Lessons 06–11`, `M6–M11`)

6. **Committee Disagreement Gates** (`lessons/06.md`): Run `node lab.mjs committee c-201` to see why a single `0.94`-confidence specialist triggers `ERR_SIGNAL_RINGING` on glare-shifted boards while a 3-view committee splits `2-to-1` (`variance: 0.224 >= 0.12`).
7. **Nearest-Twin Memory and Failure-Twin Guards** (`lessons/07.md`): Run `node lab.mjs knn n-304 f-118` to catch novel `3-to-0` agreement (`dMin = 0.73 > 0.38`) and hot-patch recurring corner-via resonance (`f-118`, `f-119`) in `0 ms`.
8. **Multi-Scale Pyramid Patches** (`lessons/08.md`): Run `node lab.mjs pyramid p-402` to inspect why a `16x16` fine crop misses a vertical power bar `28` cells away while `4x4` context pooling + `16x16` contact zoom (`512` values vs `4,096`) solves `12/12`.
9. **Budgeted Simulator Lookahead** (`lessons/09.md`): Run `node lab.mjs lookahead --budget-ms 15` to see a `4`-step deterministic rollout across `3` candidates resolve `17/20` (`85%`) uncertain border cases in `3.0 ms` (`$0` API cost).
10. **Speculative Draft and Parallel Verify** (`lessons/10.md`): Run `node lab.mjs speculative plan-801` to watch an `8`-net bus draft (`2.0 ms`) + parallel check (`1.5 ms`) keep prefix `0..5`, splice step `6`, and finish in `445 ms` vs `3,200 ms` (`7.2x` speedup).
11. **Selecting and Composing Cascade Architectures** (`lessons/11.md`): Run `node lab.mjs ablate` and `node lab.mjs compose c-201` to map each mechanism to the three cascade questions, hit `60/60` safety at `1.7%` Teacher calls (`2.43 ms`), and expose `18.53 ms` redundant gate bloat.

### Act III: Calibrated Decisions & Evaluation (`Lessons 12–13`, `M12–M13`)

12. **When a Better Router Loses the Rollout** (`lessons/12.md`): Run `node lab.mjs workshop4` to replace fixed Top-2 with `1/3/0` conformal choices, preserve a `3`-way verified CI tie with `0` preference loss, and recover synthetic DR lift `0.78 - 0.60 = +0.18` despite `82%` status-quo keeps.

13. **Which Queue Owns the Failure?** Open the [cloud rollout simulator](bench/m13.html) to replay five clusters, challenge a rollback, audit a host repair and verify a tree split. [Read Lesson 13](lessons/13.md).

Test any custom Act I or Act II board JSON or preset ID anytime with `node lab.mjs transfer-check b-104` or `node lab.mjs transfer-check c-201`.

### Act IV — Inside Specialist Workshop: Cloud Auto-Scaling & Production Fleet Control (`Lessons 14–17`, `M14–M17`)

A rush of sign-ins and a scheduled job look identical to the scaling rule. Which signal justifies starting more copies? [Predict the outcome](bench/m14.html#preflight), then run `node lab.mjs autoscaler` from this folder. Append `--m14`, `--m15`, `--m16` or `--m17` to replay one decision.

The lab adapts the following modules from `specialist-workshop/workshop/` (Workshop 8.0–10.0) into small JavaScript examples. The incidents, load tests and outage results are synthetic. No cluster access or Python package is required.

| Lesson | Simulator | Workshop source |
| --- | --- | --- |
| [M14 · Preflight](lessons/14.md) | [Open replay](bench/m14.html#preflight) | `preflight.py`, `filter_bounds.py` |
| [M15 · Service claims](lessons/15.md) | [Open replay](bench/m14.html#dag) | `claim_fallback_dag.py`, `rule_interaction_matrix.py`, `clean_draft_quarantine.py` |
| [M16 · Human overrides](lessons/16.md) | [Open replay](bench/m14.html#reconcile) | `plan_time_dropout.py`, `declarative_reconciler.py` |
| [M17 · Load tests](lessons/17.md) | [Open replay](bench/m14.html#dominance) | `dominance_quotient.py`, `holdout_wear_budget.py` |

Edit the Act IV functions in `workspace/starter.mjs`. In the simulator choose **My workspace** and reload after each edit. The rule-order comparison and module compiler are supplied examples in `model-act4.mjs`. The 240-entry catalog has eight names per resource tuple in each processor family. Its 24-fold reduction depends on those aliases and the assumed resource ordering.

### Act V — Inside Specialist Workshop: Policy X-Ray, Pipeline Ceilings & Proof-Carrying Evaporation (`Lessons 18–21`, `M18–M21`)

Two hundred random unit tests missed an overload priority cliff, a stage cleanup capped every downstream ranker at `62.5%`, and an edge gateway needs a verified sub-millisecond policy across four languages with live drift protection. [Open the Act V simulator](bench/m18.html#xray), then run `node lab.mjs xray` (`--m18`, `--m19`, `--m20` or `--m21`).

| Lesson | Simulator | Workshop source |
| --- | --- | --- |
| [M18 · Policy X-Ray](lessons/18.md) | [Open replay](bench/m18.html#xray) | `ast_xray.py`, `cegis_repair.py` |
| [M19 · Pipeline ceiling](lessons/19.md) | [Open replay](bench/m18.html#ceiling) | `pipeline_ceiling.py`, `handoff_contracts.py` |
| [M20 · Proof bundle](lessons/20.md) | [Open replay](bench/m18.html#bundle) | `contract_lock.py`, `proof_carrying_edge.py` |
| [M21 · Evaporate](lessons/21.md) | [Open replay](bench/m18.html#evaporate) | `evaporate.py` |

## Interactive Browser Workbench

Serve `courses/specialist-cascade-lab/` over local HTTP (`python3 -m http.server`) and open `public/index.html` for the 21-lesson reader or `bench/index.html` for the four-tab simulator and evaluator (toggle **My Workspace** to run `workspace/starter.mjs` directly in your browser).
