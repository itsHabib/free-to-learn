# 1 · Launch a shadow ray

The camera finds a spot on a marble. To decide whether the spot is lit, the renderer sends another line from that spot toward the light. The spot is stored with fewer digits than the camera used. Predict what happens if storing it moves it just inside the marble. Would ignoring the first small distance along every ray also risk hiding a separate, nearby blocker?

## Ask your agent

> Work in `agent-track/src/mine/rung-01.mjs`. First draw the two rays and state which side of the surface each new ray should start on. Wait for my prediction before editing. Expose intersectTriangle, intersectSphere and spawnRay. Walk me through the supplied primitive intersections in raytracer-core.js. Accept hits strictly between the two distance limits. A hit exactly at either limit falls outside this open interval. Show how to move a rounded hit point along its outward normal when a secondary ray leaves or enters. Keep the tests and fixtures intact.

A ray has `origin` and `dir` vectors with x, y and z components. A point on the line is the origin plus the direction scaled by a distance parameter. The nearest admissible triangle or sphere hit returns that parameter. A miss returns null. A triangle carries vertices a, b and c. A sphere carries center and radius.

**Audit the geometry.** Start at vertex a. One coordinate tells how far to move along edge ab, the other along edge ac, measured in fractions of each edge. Ask the agent to trace how Möller–Trumbore finds those two coordinates. What happens if their sum exceeds one? For a sphere, which of the two crossings survives when the origin is inside?

```sh
RAY_IMPLEMENTATION=agent-track/src/mine node --test agent-track/test/rung-01.test.mjs
```

The test shoots 1,024 outward rays from rounded points on a lit hemisphere. It also sends a ray into the marble and puts a separate tiny blocker close to its surface. Save the self-hit count before and after your repair.

<details><summary>Hint after your prediction</summary>

A normal points straight out of a surface. Look at which side the outgoing direction points toward, then move the origin a small distance onto that side. Size this offset for the scene and its point precision. Too large an offset can leap over a nearby surface.

</details>

**Transfer.** Move the camera inside a hollow shell. Which side should a ray start on after reflecting off the inner wall? Draw the outward normal and the outgoing direction before choosing.
