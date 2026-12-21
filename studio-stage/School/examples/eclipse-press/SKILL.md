---
name: eclipse-press
description: Size an HTML canvas within a pixel budget on dense screens and inspect the loss of fine detail.
---

# Cap the canvas grid

Use this when a screen requests a large backing grid for a preview. Open `index.html`. With **3×** selected, compare **Full request** and **Fit budget**. Enlarging each side three times gives nine times the area.

1. Take `bitmap` from `rule.js`. Pass the positive CSS width and height, requested pixel density, `true` and a whole pixel limit of at least one. Divide the limit by the CSS area, take the square root and use the smaller of that scale and the request. Round down to whole pixels. Preserve one pixel along a narrow axis.
2. Follow `printPreview` in `app.js`. The 640 × 400 design simulates a fixed screen area. In a live layout, measure your own CSS box and read the device density again on resize. Set the display size separately. Reassigning canvas dimensions clears the drawing and its transforms. Scale each axis by the actual grid size divided by the design size and paint again.
3. For a canvas with a separate CSS width and height and no border, keep those display dimensions in CSS. Call this function on layout changes and after a change of screen. Supply a drawing function that uses the displayed dimensions.

```js
function redraw(canvas, paint) {
  const box = canvas.getBoundingClientRect()
  if (!box.width || !box.height) return
  const size = bitmap(box.width, box.height, devicePixelRatio, true)
  canvas.width = size.width
  canvas.height = size.height
  const ctx = canvas.getContext('2d')
  ctx.setTransform(size.width / box.width, 0, 0, size.height / box.height, 0, 0)
  paint(ctx, box.width, box.height)
}
```

4. Use `inspect` to sample the actual bitmap. Keep a crisp reference square beside fine strokes and a contrasting rim around the lens. Keep the controls and count outside the drawing at phone width. Test 1×, where both rules agree, as well as a request above the budget.

Change `pixelLimit` from 576000 to 1024000. Reload at **3×** and choose **Fit budget**. The 2× grid should be 1,280 × 800 and the lens should read 64 × 64. Restore the limit and run `node check.mjs` with Node.js 20 or later.

Compare the artwork at 1×, 1.5× and 2× at the intended display size. Check the thinnest meaningful line and record the backing pixels. Choose the smallest setting that keeps it legible on your target devices. Check browser dimension limits separately. These counts say how many poster pixels are allocated. They do not measure drawing time.
