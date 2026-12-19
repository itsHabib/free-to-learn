---
name: fox-frame
description: Keep a chosen subject in responsive hero images and book covers as the display aspect ratio changes.
---

# Position an image around a point

A centered crop assumes the important part is near the middle. In this cover the fox’s eye sits near the right edge. Open `index.html` and compare Portrait before and after **Follow the point**.

1. Borrow `coverCrop` in `rule.js`. Supply the source width and height, the destination width divided by its height, a point in source pixels, and `true`. For a stored percentage, multiply each fraction by the corresponding source dimension first.
2. Keep the largest rectangle of that shape. Place its center on the point and limit each origin so the rectangle stays inside the image. The result contains the origin, size and signed distance to the nearest edge.
3. Take the proof positioning in `app.js` from `render`. It scales both dimensions by the same factor and offsets the original inside a clipped window. Recompute when the window changes size. The large illustration and marker are editing aids.
4. Test a tall and a wide destination. Verify the image fills each one and keeps its proportions. Put the ring on the fox’s eye, then on the sun. In a narrow layout let the controls wrap and keep the proof visible beside its reading.

The rule assumes a positive ratio and a point within the original. It protects one location. For a whole face, store a bounding box and check if it can fit. For several subjects far apart, consider a separate composition.

**Edit to try.** Change the Portrait input value in `index.html` from `0.75` to `0.9`. After reload, the center crop should keep the eye by 19 pixels in a 675 × 750 proof. Run `node check.mjs` for the original numeric cases.

## Try the numbers

In `coverCrop(1200, 750, 0.75, { x: 919, y: 338 }, true)` the last value asks the frame to follow the eye. The cover is 562.5 units wide. Its left edge stops at 637.5 to keep the right edge inside the picture. The eye is 281 units from that edge.

For the optional arithmetic checks, open a terminal in this example’s folder and run `node check.mjs` with Node.js 20 or later. It reports the cases it checked. After an edit, reload the page and make the visual check separately.
