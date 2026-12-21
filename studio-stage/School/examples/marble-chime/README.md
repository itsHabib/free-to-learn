# Which chime rang first?

A toy marble rolls over three switches. Each switch should ring one chime. Open `index.html` and look at the time labels. With **All together**, the diagram rings every chime as soon as the marble reaches the first switch. Choose **On contact**. Which chimes still show a time at 2 seconds?

From the left, the marble crosses one space every second. The switches are 1, 3 and 5 spaces away. At 2 seconds the marble has crossed only the first one. A shows 1 s. B and C are waiting.

Choose **Right**. The numbers on the track count spaces. At 2 seconds from the right the marble is on 4. Now predict which chime will ring at 5 seconds. Move **Time** back and forth across 5 seconds to check. **Replay** starts at zero. You can pause and resume. If your device requests reduced motion, **Step** advances one space and **Reset** returns to zero. Sound is optional.

## Make the marble faster

In `app.js`, change `const secondsPerSpace = 1` to `const secondsPerSpace = 0.5`. Save and reload. Choose **On contact** from the left. At 2 seconds the marble should be at space 4. A should show 0.5 s and B should show 1.5 s. C should still be waiting. Restore 1 and reload.

In another project, try showing when a message reaches each stop on a route. Keep the arrival times visible after the message moves on. Use observed times if the speed varies.

## Check the original rule

For an optional code check, use Node.js 20 or later. Open a terminal in this example’s folder and run `node check.mjs`. Look for `Chimes passed`. The script calls `rule.js` with its own times. Check your edit to `app.js` in the browser.
