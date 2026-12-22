# Writing Pass 2 — `specialist-cascade-lab` (Commit `2f19481fd`)

## Scope and Updates
- Deepened Lesson 4 (`lessons/04.md`), `model.mjs`, `lab.mjs`, `tools/figures.mjs`, and `bench/` with a concrete `24`-board spatial aliasing suite (`SPATIAL_ALIAS_SUITE`, canonical pair `a-open` vs `a-wall`) proving that **Summary Numbers Alone** (`6` obstacles, `2.34%` density, `4.10` mean clearance) miss `12/24` (`50%` error) while adding `16x16` **spatial patch descriptors** (`northCorridorHits`, `diagWallSpan`) cuts errors to `0/24` (`0%`).
- Added a full hands-on `git clone` starter workspace (`workspace/starter.mjs`, `starter/starter.mjs`, `reference/solution.mjs`, `check.mjs` milestones `M1–M5`) with targeted misconception hints and live browser workspace switching in `bench/index.html`.
- Added `lessons/figures/numbers-vs-spatial-patch.svg` and tightened `walk-forward-leakage.svg` text margins.

## Measured Standards (`course-standards.mjs`)
- `node scripts/course-standards.mjs specialist-cascade-lab`: **10/10 pass** (`0` unwaived FIX hits, `firstAction <= 96w`, `longestRun <= 96w`, `medianSentence <= 15w`, `rareShare <= 0.05`, `OK: 6 figures match tools/figures.mjs`, valid cold reads in `course-qa/cold/lesson-01.json` and `lesson-04.json`).
- `node check.mjs all` (untouched `workspace/starter.mjs`): `0/5` clean `TODO M1..M5` diagnostics (`exit 1`).
- `node check.mjs all --file reference/solution.mjs`: `5/5` milestones pass (`exit 0`, `M5`: `5,039` bytes `< 10 KB`, `26/26` `100%` parity).
