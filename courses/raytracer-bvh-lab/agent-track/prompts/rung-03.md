# 3 · Decide whether a box deserves children

A tree of boxes, called a bounding volume hierarchy or BVH, narrows the triangle search. A leaf is a box where the search switches to testing triangles. Your scene contains eleven triangles clustered near a wall and a twelfth across the room. Sketch the two boxes you would keep. Now move the distant triangle into the pile. Does adding a box still pay?

## Ask your agent

> Implement build(triangles) in `agent-track/src/mine/rung-03.mjs`. Return null for an empty scene. Each node has a box. A leaf holds items with tri and its original index. A branch holds left and right. Inspect the supplied bin scorer in agent-track/src/bins.mjs and describe its memory use. Compare the cost of the best valid split against keeping a leaf. Preserve every item exactly once. Show what happens when all centers coincide. Leave tests intact.

The scorer sorts centers into twelve intervals, or bins, on each axis. It gathers each bin's triangle count and the box enclosing the actual triangles. This matters for long triangles whose tips reach far outside the bin holding their center. The total box area of each side estimates how often a ray will enter it.

**Audit the split.** A leaf with eight triangles costs eight intersection tests in the model. A branch costs one box traversal plus each child's triangle count weighted by its share of the parent's surface area. Estimate the work when both child boxes cover almost the whole parent. Would your implementation accept that split?

```sh
RAY_IMPLEMENTATION=agent-track/src/mine node --test agent-track/test/rung-03.test.mjs
```

Record the sizes of the root's children for the outlier scene and the number of items in the root for the overlapping scene. The checker also walks every box to confirm it encloses its contents.

<details><summary>Hint after your prediction</summary>

Discard a candidate when either side is empty. Keeping all the triangles in one leaf is also a candidate. It costs one triangle test per item with no further box traversal.

</details>

**Transfer.** Imagine a machine where testing a triangle costs four times as much as visiting a box. Which term in the score changes? Would you expect more or fewer leaves to split?
