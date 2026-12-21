---
name: place-callouts
description: Fit teaching labels around the action and controls in a responsive diagram, game replay or animated chart, especially on phones.
---

# Place callouts

Identify what has to remain visible. Reserve rectangles around the moving subject and the controls, in the same CSS coordinates as the label. Measure text after fonts load.

Try above, below, left and right. A convenient search takes the four corners inside the live area too. Use **top-left** coordinates for each candidate. Reject candidates outside the live area. For each reserved box b, reject a label at (x,y) of size (w,h) when both axes overlap.

```js
const overlaps = x < b.left + b.width && x + w > b.left &&
                 y < b.top + b.height && y + h > b.top;
```

Prefer a nearby free spot. Keep the leader tied to the original point. If none fits, show the reading in a separate row. Clamping one corner alone can leave the far edge off screen.

**Check** a small screen with a large number, then move the subject toward each corner. You should still be able to see the landing, read the value and tap each control.

Run `node scripts/check.mjs`. Compare the [covered action](assets/before.png) with the [clear action](assets/after.png).
