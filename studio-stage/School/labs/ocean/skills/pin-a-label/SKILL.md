---
name: pin-a-label
description: Attach a ruler or callout to a moving point in a 3D or canvas view. Use when resizing, zooming, or rotating makes an overlay drift.
---

# Pin a label

Choose a physical point you could touch, such as the middle of a board’s underside. Sample it after applying the current pose. Project it again whenever the camera, viewport or pose changes.

For a camera that returns coordinates from −1 to +1 with positive y up, map into the drawing rectangle. Use the rectangle’s displayed size **in CSS pixels**. The drawing buffer can be twice as wide.

```js
const px = rect.left + (point.x + 1) * rect.width / 2;
const py = rect.top + (1 - point.y) * rect.height / 2;
```

This yields coordinates in the parent if the rectangle is parent-relative. For an SVG that exactly covers the drawing, omit the offsets. Keep this endpoint fixed when you move the text. Hide a point behind the camera.

**Check** the top left, centre and bottom right. Double pixel density at fixed display size. The line should still meet the same three marks. Move the camera while paused. The measured gap should stay constant.

Run `node scripts/check.mjs` in this folder. Edit the projection in the example to reproduce the [slip](assets/before.png) and [repair](assets/after.png).
