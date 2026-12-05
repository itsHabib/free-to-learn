# Raytracer, SAH BVH & Glass Path Tracer — 5-Rung Agent Track

Build a physically grounded raytracer and Bounding Volume Hierarchy accelerator with your coding agent across five rungs: shadow-acne surface offsets, NaN-safe slab AABB tests, Surface Area Heuristic (SAH) binning, closest-hit front-to-back BVH traversal, and Fresnel total-internal-reflection glass transport.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p src/mine && cp -n src/traps/rung-*.mjs src/mine/
RAY_IMPLEMENTATION=src/mine node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Shadow-ray bias | Normal-oriented surface origin offset preventing self-shadowing acne | Offsetting along ray direction or failing to flip normal on back-facing hits |
| 2 · Slab AABB test | IEEE-754 reciprocal slab intersection handling axis-parallel rays on box faces | Producing `0 * Infinity = NaN` when an axis-parallel ray lies directly on a slab plane |
| 3 · SAH BVH builder | Binned Surface Area Heuristic split with leaf-cost stopping rule and median fallback | Splitting degenerate equal-centroid clusters into an empty child and looping infinitely |
| 4 · Closest-hit traversal | Front-to-back child ordering tightening `far = hit.t` after each triangle hit | Returning the first leaf hit before testing an overlapping nearer sibling box |
| 5 · Dielectric glass BSDF | Snell refraction, Schlick Fresnel reflectance, and Total Internal Reflection | Taking `Math.sqrt` of a negative discriminant at steep internal angles instead of reflecting |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Visual bug prompt, architect contract, and boundary check per rung |
| `src/reference/rung-01.mjs … rung-05.mjs` | Working ray offset, slab test, SAH builder, BVH traversal, and dielectric BSDF |
| `src/traps/rung-01.mjs … rung-05.mjs` | Planted rendering bugs that pass ordinary rays and fail grazing/axis/internal-reflection boundaries |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Ordinary + boundary contract suites driven by test/compare.mjs |
| `render.mjs` | Renders the glass-marble scene to an image (`node render.mjs`) |
