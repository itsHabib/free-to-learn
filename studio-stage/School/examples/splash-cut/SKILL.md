---
name: splash-cut
description: Give a coarse timeline a fine scrub control for reaching a specific frame with a pointer, touch or keyboard.
---

# Scrub to a precise frame

A timeline that jumps 12 frames per tick skips frame 125. Open `index.html` offline. The illustrated splash peaks on that frame. Choose **One frame**, start at 120 and move the lower slider to +5.

1. Borrow `scrub` in `rule.js`. Keep a starting frame and a signed count of ticks from it. Large ticks span the clip quickly. A fine tick moves exactly one frame. `scrub(120, 5, true)` returns `{ frame: 125, step: 1, atLimit: false }`. With `false` the frame is 180.
2. In `app.js`, `render` reads both sliders and paints the result. Keep the starting frame independent from the displayed frame. Feeding the last output back as the start would add the same offset again on each redraw.
3. Clamp the displayed result to the first and last drawings. If your editor stores a frame count, the last zero-based index is one less than that count. The fine control here spans eight ticks each way. From 120 the fine slider reaches 112 through 128. From 132 it reaches 124 through 140. The ranges overlap. Check each pair of neighboring starts for a gap, including the end of the clip.

Keep the numeric frame and target beside the picture. Fit each slider to the full available width on a phone and preserve arrow keys. The clip uses illustrative poses and includes both endpoints of one second. A video player also has to request and display the actual decoded frame.

**Independent edit.** Set `stride` in `rule.js` to 6. Reload and inspect the screen. From 120, one coarse tick should land on 126. Five fine ticks should still reach 125. Restore 12 before the optional `node check.mjs` run here with Node.js 20 or later. It checks reachability under the original settings.
