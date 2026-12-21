---
name: clocktower
description: Stabilize level of detail changes when camera jitter keeps crossing one distance threshold.
---

# Remember the last drawing

Use this when a scene swaps two versions of an object near a distance limit. Open `index.html` and step between stops 4 and 5 with **Back** and **Next**. A single boundary makes the minute marks blink at 49 and 51 m.

1. Borrow `detailAt` from `rule.js`. Pass the current distance, the previous detail state and `true` to use two limits. Show the detailed object at or below the inner distance. Use the plain one at or beyond the outer distance. Keep the last choice between the two.
2. Keep separate state for each object. This route starts detailed at 44 m. If your object starts between the limits, choose its initial state explicitly. See `walk` in `rule.js` and `show` in `app.js` for replay on a seek. A live camera can keep the previous result and advance once per update.
3. Switch a group of small features together. Here `#ornament` holds the numbers and minute lines. Keep the silhouette, hands and centre stable when changing the group. Check both views at phone size with motion paused. The distances and count remain in readable page text.

Change `margin` from 4 to 1. Reload with **Two limits** at stop 5. The boundaries now sit at 49 and 51 m. Look for a plain face and 3 switches. Restore 4 and check stops 2 and 9. At 49 m they now show opposite faces. Run `node check.mjs` with Node.js 20 or later.

Pause at the last distance where readers can distinguish two adjacent ticks. Use that to choose the switch to a simpler face. On the return, wait until the ticks are easy to separate. Replay a small camera wobble on both sides of each limit. A large movement can still cross both limits. This illustration scales one tower and counts switches. Profile the cost of your own drawings separately.
