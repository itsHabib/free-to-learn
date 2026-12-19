---
name: night-tram
description: Smooth the motion of a camera or indicator toward a target at different frame rates.
---

# Close a fraction of the gap

A tram in a game gets farther on the faster screen. Open `index.html` at 1.00 s and compare **Per frame** with **By time**. The lower tram’s gap shrinks from 8 m to 4 m, matching the upper one.

1. Copy `approach` from `rule.js`. Give it the current position, target, seconds since the last update and a positive time to close half the gap. Use the same units for both positions.
2. Every time the browser asks you to draw a new frame, subtract the previous timestamp from the current timestamp. Divide milliseconds by 1,000 to get seconds. Start the first frame with an elapsed time of zero. Use the returned position on the next frame.
3. If the target changes, update to the instant of the change using the old target first. Retain the resulting position. If pausing should freeze motion, restart the clock on resume.
4. Check the same elapsed time under different frame schedules. Start at 60 px and aim for 140 px with a half-second halving time. Updates of 0.25 s and 0.75 s together should reach 120 px, as should one update of 1 s.

In this example `gapAt` replays a fixed number of updates so the slider can go backwards. A live animation only needs its latest value and timestamp. Closing a fraction of the gap each time can keep the motion going indefinitely. If a move has an exact end time, choose a duration and calculate progress from its start.

For the worked edit, change `halfSeconds` from 0.5 to 1. At 1.00 s **By time** should leave 8 m on both tracks. **Per frame** should leave 11.31 m on the lower one. Run `node check.mjs` with Node.js 22 or later from this folder. Restore the original after comparing.

Keep the destination visible and the two distances in text. The street view uses WebGL. The track map uses the same gaps when that view is unavailable.
