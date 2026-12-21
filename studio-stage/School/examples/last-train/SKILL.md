---
name: last-train
description: Fix animation drift across refresh rates or dropped frames. Advance a timed UI preview using its elapsed timestamp.
---

# Keep a timed preview on schedule

A train animation takes twice as long on a slow display when each frame advances a fixed distance. Compare the headlight with the dashed clock marker at one second.

1. Open `index.html` and switch from **Frame count** to **Elapsed time** at 30 frames per second. The train moves from 25% to 50% of the route.
2. Borrow the elapsed branch of `progress` in `rule.js`. Record the start timestamp once. Each frame, subtract it from that frame’s timestamp. Divide by a positive duration in the same units and clamp to the range from zero to one. Apply the fraction to your own path or easing curve.
3. In `app.js`, pausing cancels the next draw. When you resume, `replay` stores the time already played in `offset` and starts a new clock. Pause at 800 ms, resume and play another 100 ms. The preview now shows 900 ms however long you paused. The simulated frame loss in `preview` is only for the lesson.

Give the expected location a distinct outline. Keep it visible when it overlaps the moving object. Let the playback bar wrap below the scene on narrow screens. For reduced motion, offer manual time steps or the finished state.

**Independent edit.** In `rule.js` change `assumedRate` to 30. With no stall at 1.00 s, frame counting reaches 50% at 30 and 100% at 60. Elapsed time reaches 50% at both rates. Restore 60 and run `node check.mjs` for the original cases. See `README.md` for setup.

Between callbacks even a correct timeline holds its last picture. Decide whether a background tab should pause your timeline or catch up when it returns. This example pauses when hidden and models a separate short drawing stall inside the preview.
