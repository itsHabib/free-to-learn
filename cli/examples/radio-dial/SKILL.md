---
name: radio-dial
description: Redirect an interrupted UI animation without a position jump. Use for tab indicators, sliders and repeated taps on moving controls.
---

# Redirect a moving indicator

A radio needle is still heading to 106 when the next tap selects 92. Starting at the previous target jumps over the unfinished part of the trip.

1. Open `index.html` at 400 ms. Compare **Old target** with **Live needle**. The 8 MHz jump should disappear.
2. Take `position` and `redirect` from `rule.js`. Use one clock for the starting time and every later sample. Supply a positive duration. In production keep the live branch. Evaluate the current move before replacing it, then save that sample as the new start and the event time as the new start time.
3. In `app.js`, see how `draw` chooses a segment for the scrubber. A live control needs only its current segment. Cancel old callbacks so a late paint cannot restore a prior target.

Use a thin solid indicator against a light field. Break the line around labels, keep an exact value outside the scale and let the controls stack on phones. A reduced-motion product can jump directly to each requested destination. This teaching view offers a manual stepper.

**Independent edit.** Start the first move at 94 in `app.js`. The new 12 MHz trip keeps its 800 ms duration. At 400 ms check that the old rule jumps 6 MHz from 100 to 106. The live rule should stay at 100 and still finish at 92. Check that edit by eye, then restore 90. The optional `node check.mjs` command uses its own inputs for `rule.js`. See `README.md` for setup.

This linear rule keeps position continuous. A change of direction can still change velocity abruptly. An eased move must sample its own easing curve.
