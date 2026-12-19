---
name: marquee
description: Adapt a small offline example where two lamp sequences share a summary and need different actions.
---

# Borrow the cue box

Use this example to test whether a summary keeps enough information for a decision. Open `index.html` offline. A final star calls Fox onstage and a final moon calls Owl.

1. Copy this whole folder. Open `cue.js` in the copy. Find `summarize` and the `calls.get(reading)` lookup in `run`. Use one map entry per reading. For example, save `calls.set("2 stars · 1 moon", "Fox")`. The next show produces the same reading, so `calls.get(reading)` returns Fox again. Include the final flash instead. Now the keys end in `last moon` and `last star`. One can map to Owl and the other to Fox. Including a show name in the key would let the box distinguish identical readings.
2. At the top of `cue.js`, change the first list in `shows` from `["star", "star", "moon"]` to `["star", "moon", "star"]`. Save the file. Both shows now end in a star. Predict what happens to the value of keeping the last flash.
3. Reload the copy. Choose **Totals only**, then Fox and **Run both shows**. Both calls should succeed for 4 tickets. Keeping the last flash now costs a ticket without improving the calls.

Run `node check.mjs` with Node.js 20+ on the original for the passing example. In the modified copy, its one-correct-call check should fail because both calls can now be right.

## Borrow the look

Keep the two actor portraits visible above the choices. The star and moon
repeat next to the actor names, so a player can check the rule without
remembering a color. In `style.css` compare the dark pressed buttons with
the red button that runs the shows. Keep those two jobs distinct even
when the cards stack.
