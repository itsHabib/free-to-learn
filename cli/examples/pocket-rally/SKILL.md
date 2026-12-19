---
name: pocket-rally
description: Keep steering buttons usable across track sizes. Use for small touch controls, missed presses or controls that cover a game.
---

# Keep the steering target usable

A rally car misses a gate because its arrow shrank along with the track. Open `index.html` and compare **Scale down** and **Keep a minimum** on the same cross.

## Borrow the sizing rule

Read `buttonSize` and `inside` in `rule.js`. Choose a minimum for a square in browser pixels, then use that size for the visible button and its hit area. Include the top and left edges and exclude the opposite edges. Then two buttons that touch cannot both count a tap on their shared edge. Try −24 and 24 px on the 48 px button. The first tap counts and the second misses. `steer` keeps a missed press separate from a tap on the wrong arrow.

In `app.js`, `draw` measures the available width and sets the real buttons’ side length. A browser may move a click onto a nearby button. Use the pointer release coordinates to measure the tap from the current button centre. Wait for the click to confirm it so a cancelled touch has no effect. The board listens beside each button so a near miss can leave a cross. Keep ordinary button and keyboard behaviour when borrowing this for another game.

## Test a different size

Change `minimum` from 48 to 40 in `rule.js`. On gate 1, **Keep a minimum** now misses at 21 px and turns at 19 px. Try a 700 px track if space permits. Both modes then use 56 px. Run `node check.mjs` in the unchanged example.

Reserve space for the largest buttons beside the outer lanes. On a phone, make sure the cross and the full car remain visible. The offset slider tests horizontal taps. The page accepts real taps within 30 px of each centre on both axes. It cannot tell you which size your players prefer.
