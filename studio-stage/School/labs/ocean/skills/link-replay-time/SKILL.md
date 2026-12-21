---
name: link-replay-time
description: Synchronize a graph, pose, label and keyboard controls in an interactive replay. Use when one view advances early or shows a different instant after seeking.
---

# Link replay time

Make one sample index the source of truth. Resolve the input once, then derive every view from the result. During playback derive the index from elapsed time. A second animation loop for a chart will drift.

```js
const move = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0;
const i = Math.max(0, Math.min(samples.length - 1, index + move));
const current = samples[i];
const previous = i > 0 ? samples[i - 1] : null;
const change = previous ? current.height - previous.height : null;
const cursor = (current.time - start) / (end - start);
```

Use the sampled quantity in its own units for direction. Screen y often increases down. The previous sample is the one before the selected instant, even after a backward seek. With no previous sample, show “unknown”. Matching readings with two samples mean “steady”.

**Check** an irregular trace. Select a late mark, step back, then advance. Compare time, point, sign and graph cursor with a direct seek. At both ends the index must stay in range.

Run `node scripts/check.mjs`. Compare the [slipped plot](assets/before.png) with a [single clock](assets/after.png).
