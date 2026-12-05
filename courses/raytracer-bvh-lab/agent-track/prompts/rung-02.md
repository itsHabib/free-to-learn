# 2 · Keep the ray on the box edge

A box surrounds a group of triangles. Missing the box lets the renderer skip every triangle inside. A ray now skims exactly along one edge of that box. If the box test says “miss,” what geometry might disappear from the image?

## Ask your agent

> Implement slab(ray, box, near = 0, far = Infinity) in `agent-track/src/mine/rung-02.mjs`. The box has min and max vectors. Return the common closed interval as { near, far }, or null. Before coding, work a ray along an edge in both directions. Show me the interval each pair of parallel faces permits. Leave the tests unchanged.

The strip between two parallel faces is a slab. A ray traveling along an axis enters and leaves its slab at two distances. Travel in the opposite direction and the faces trade places. A direction component of zero means the ray's coordinate on that axis stays fixed throughout the trip.

**Make a prediction.** The box spans −1 to 1 on each axis. The ray starts at (1, 1, −3) and moves in the positive z direction. Write the distances at which it enters and leaves. Then move its x coordinate just beyond 1. What changes?

```sh
RAY_IMPLEMENTATION=agent-track/src/mine node --test agent-track/test/rung-02.test.mjs
```

Compare a hit from the box interior with a hit on the edge. Record the first intermediate value that changed the verdict. Exercise negative zero, a nearly parallel ray and a maximum distance shorter than the interval.

<details><summary>Hint after your prediction</summary>

JavaScript represents the reciprocal of zero as infinity. Multiplying that by a zero face distance yields NaN. For a parallel ray the origin's coordinate alone tells whether that slab allows the entire interval or none of it.

</details>

**Transfer.** A windowpane has zero thickness along z. A ray crosses it at a single distance. Which comparison keeps that contact for the later triangle test?
