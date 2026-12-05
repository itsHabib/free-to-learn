# SIMT GPU Core & Tile Rasterizer — 5-Rung Agent Track

Build a 32-lane SIMT software GPU core in JavaScript with your coding agent across five rungs: lockstep warp execution & lane shuffles, nested SIMT divergence masks, 32-bank shared-memory conflict & broadcast accounting, top-left subpixel tile rasterization, and scoreboarded dual-warp latency hiding.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p work
AGENT_TRACK_IMPL=work node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · 32-lane SIMT warp | Predicated lockstep execution and simultaneous cross-lane register shuffle | Reading and writing lane registers in one pass so earlier lanes overwrite values later lanes still need |
| 2 · Nested branch masks | Control-flow reconvergence stack computing `elseMask = parentMask & ~thenMask` | Computing `~thenMask` without intersecting `parentMask`, waking inactive outer-branch lanes |
| 3 · 32 shared-memory banks | Cycle counter distinguishing multi-row bank conflicts from single-word broadcasts | Counting 32 lanes reading the exact same address as a 32-cycle conflict instead of a 1-cycle broadcast |
| 4 · Top-left tile rasterizer | Half-space edge functions with exact Direct3D/Vulkan/WebGL top-left tie-breaking | Treating every horizontal edge `dy === 0` as a top edge regardless of winding direction, double-drawing seams |
| 5 · Scoreboarded warp scheduler | Zero-overhead warp switching hiding global-memory load latency via RAW/WAW hazard checks | Tracking pending load destinations for WAW hazards while letting a warp read an unready register (RAW) |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Hardware rule, architect prompt, and planted agent trap per rung |
| `src/reference/` | Reference warp, divergence stack, bank analyzer, rasterizer, and warp scheduler |
| `src/traps/rung-01-llm-bug.mjs … rung-05-llm-bug.mjs` | Planted GPU bugs (in-place lane shuffle clobber, unmasked `~thenMask` nested ELSE, broadcast counted as 32-way conflict, undirected horizontal top edge, write-only register scoreboard) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Seeded property suites (`node --test test/`) |
