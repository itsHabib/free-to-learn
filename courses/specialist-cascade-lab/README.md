# Specialist Cascade Lab: Rule Guards to Edge Cascades

Build your own `16x16` circuit board trace router in `workspace/starter.mjs` across five hands-on milestones (`M1–M5`), moving from unguarded neural guesses to a `< 10 KB` zero-dependency edge cascade with `100%` verifier parity. Every check and browser simulator runs offline in Node 22+ with zero external packages.

## Hands-On Project Milestones (`workspace/starter.mjs`)

Start or reset your workspace and grade each milestone with targeted misconception hints:

```sh
node lab.mjs start            # initialize workspace/starter.mjs
node check.mjs m1             # M1: Constraint Guard (22/24 violations -> 0/24)
node check.mjs m2             # M2: Decision Tree + Margin Abstention (0.04 ms vs 51/49 traps)
node check.mjs m3             # M3: 16x16 Spatial Patch + GRPO & Diagnostic Repair (14/24 -> 23/24)
node check.mjs m4             # M4: Self-Shrinking 3-Tier Cascade (100% -> 29% -> 4% -> 0% Oracle)
node check.mjs m5             # M5: < 10 KB Zero-Dependency Edge Compiler (100% parity)
node check.mjs all            # run all 5 milestones
```

Compare your work anytime against `reference/solution.mjs` (`node check.mjs all --file reference/solution.mjs`).

## Lessons & CLI Walkthrough

1. **The Unmasked Specialist Trap** (`lessons/01.md`): Expose the `1`-cell clearance short (`ERR_CLEARANCE_SHORT`) on `b-104`, then implement `M1` (`maskLegalActions` + `verifyRoute`) to drop hard violations from `22/24` to `0/24`.
2. **Breaking the 14/24 Retry Stall** (`lessons/02.md`): See why **behavioral cloning** stalls at `14/24`, then implement `M3` group-relative rewards `(r - mean) / std` and diagnostic repair (`20/24 -> 23/24`).
3. **The Self-Shrinking Three-Tier Cascade** (`lessons/03.md`): Implement `M2` (`tier0TreePredict`) and `M4` (`decideCascade` + distillation), shrinking Oracle Teacher calls down to `0%` at `24/24` verified routing.
4. **Spatial Patches, Walk-Forward Splits, and Edge Code** (`lessons/04.md`): Break identical-averages aliasing with `16x16` patch descriptors (`50% -> 0%` error), audit walk-forward splits, and implement `M5` (`compileEdgeModule` `< 10 KB` JS with `100%` parity).

## Interactive Browser Workbench

Serve `courses/specialist-cascade-lab/` over local HTTP (`python3 -m http.server`) and open `public/index.html` for the 4-lesson reader or `bench/index.html` for the live `16x16` simulator (toggle **My Workspace** to run `workspace/starter.mjs` directly in your browser).
