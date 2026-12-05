# 4 · Stop the search at the first visible surface

Two boxes each hold one triangle. Along the camera ray, the first box spans distances 2 to 4. Its triangle covers the ray at 3. The second box begins at 6. Open the nearer box first. How many triangles must you test to decide what the camera sees? Now imagine a hole at the first hit. What must you visit?

## Ask your agent

> Implement traverse(root, ray, near, far, stats, geometry) in `agent-track/src/mine/rung-04.mjs`. Inspect the test for defaults. Return null or { t, index, tri } for the closest admissible surface. Count each slab call in stats.boxTests and each exact triangle call in stats.triTests. Use geometry.slab and geometry.intersectTriangle when supplied. Show how you order two hit boxes and when a queued box can be skipped. Keep the ray object and fixtures unchanged.

A child's box-entry distance is a lower bound on the distance of any triangle inside. Box order in memory says nothing about distance from this camera. A box entrance alone does not mean a triangle was hit.

**Audit the result.** In a scene with one triangle per box, swap the stored children without moving the objects. Ask the agent for the closest triangle, the new far limit immediately after that hit, and the number of exact tests. Record the predicted and measured counts side by side. If they differ, identify which triangle received the extra test.

```sh
RAY_IMPLEMENTATION=agent-track/src/mine node --test agent-track/test/rung-04.test.mjs
```

The checker compares against a search of every triangle on 350 seeded rays. It also reverses the children in the same two-box scene and counts calls. The ray's original far limit stays in force if neither child produces a closer hit.

<details><summary>Hint after your prediction</summary>

Read both entry distances before visiting either child. When a near triangle is hit, reduce the far limit. Compare the saved entry of the other box against that new limit before touching its triangles.

</details>

**Transfer.** Two boxes overlap. The second box begins before the first triangle hit. Can the renderer skip the second box just because the first box already produced a hit? Give distances that support your answer.
