# Decide what leaves the server

A spectator sees a rival step behind a concrete wall. The screen goes blank. You own the server message that fed the screen. Predict whether its bytes should change when that hidden rival moves deeper behind the wall.

**Ask your agent** to build `src/work/rung-03.mjs`. Export `snapshot(eye, rivals, walls)`. Points have integer `x, y` map coordinates. Each rival has a unique string `id` and may carry private fields. Walls are solid rectangles with inclusive `left, right, bottom, top` edges. A rival is visible when the closed segment from the eye to its position misses every wall.

Return `{rivals: [...]}` with visible `{id, x, y}` records ordered by ID. An invalid wall raises a range error. Before coding, ask the agent to draw the segment for a corner touch and for a wall beyond the rival.

**Audit the answer.** Compare the entire serialized message in [the tests](../test/rung-03.test.mjs). Which comparison also catches a hidden rival count? Open [the disputed decision](../src/traps/rung-03.md) after your attempt.

**Fresh case.** Move the spectator until a rival first becomes visible. Change just that rival’s private inventory. Predict which change affects the message and check it.
