---
name: relay-lights
description: Turn a game light, map needle or camera heading across zero by the shortest signed angle.
---

# Turn across north

A searchlight starts at 330° and needs to face 30° in half a second. Open `index.html`. At 0.50 s, **Subtract** leaves it facing 270°. Choose **Short turn** to light the receiver at 30°.

1. Copy `heading` and `shortTurn` from `rule.js`. Supply headings in degrees, increasing clockwise from north. The sign of the result tells you which way to turn. An exact half turn goes clockwise.
2. Save the heading and time at the start of a turn. In `aim`, keep the `shortTurn` branch. Multiply nonnegative elapsed seconds by your speed in degrees per second. Limit the distance to the planned turn so a late frame stops on the target.
3. Rotate the model and update its label from the same angle. In `view.js`, the lamp points north at 0°. The model calls that direction negative z. The drawing functions measure angles in radians. Multiply degrees by `Math.PI / 180` when drawing. For a 60° turn, use `Math.PI / 3`. This rule covers one axis. It cannot pick a shortest path between arbitrary 3D orientations.
4. Test a map needle moving from 8° to 352°. It should go 16° counterclockwise. At 4° per update the sequence is 4°, 0°, 356°, 352°. Try the reverse, a half turn and an unchanged heading too.

In the worked edit, move B from 30° to 60° in `rule.js`. With **Short turn** at 0.50 s the beam points at 30° and B is dark. At 0.75 s it points at 60° and B lights up. Choose **Swap towers** to test the return. Restore 30. From this folder, `node check.mjs` checks either version with Node.js 22 or later.

Keep the start, destination and angle readable at phone width. Preserve the time slider so someone can inspect the result without playing the animation.
