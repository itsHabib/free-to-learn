# Frame the airship

Your airship cover fits a wide screen. Does a portrait crop still show both ends? Open `index.html` in a browser. The bright rectangle is the photo. The dim parts will be cut off.

Choose **Wide**, then **Portrait**. Stay at 52 m for both. The tail crosses the left edge. The closer nose crosses the right edge by even more. Choose **Fit the ship** without changing the width. The camera moves back to 102.6 m and the nose clears the edge by 5% of the frame width.

## Follow one point

Measure from the spot the camera aims at. The point `{ x: 9, y: 2, z: 3 }` is 9 m right, 2 m up and 3 m toward you. A camera 35 m from the aim point sees this point 35 − 3 = 32 m ahead.

In `rule.js`, `focal` sets the camera’s magnification. We chose a focal length of 640 picture pixels. A larger number makes everything look bigger. To keep the same view when you double the drawing height, double this value to 1,280 too. Scaling the finished picture with CSS needs no adjustment.

`Framing.project({ x: 9, y: 2, z: 3 }, 35)` puts the point 640 × 9 ÷ 32 = 180 pixels right of centre and 640 × 2 ÷ 32 = 40 pixels up.

## Which edge sets the limit?

Try a 400 by 600 pixel crop with 5% space on each edge. From the centre you can use 180 pixels to the right and 270 up. Reverse the calculation to find how far the camera must stay from the point.

- The side needs 640 × 9 ÷ 180 = 32 m.
- The top needs 640 × 2 ÷ 270 ≈ 4.74 m.

`fitDistance` takes 32 m and adds the point’s 3 m toward you. That puts the camera 35 m from its aim. With 10% margins, the limits become 36 m and 5.33 m, so the camera needs 39 m. `frame` checks every point on the ship and retreats from 52 m as needed.

## Try it

In `rule.js`, change `inset` from 0.05 to 0.1. Reload and choose **Portrait** and **Fit the ship**. The margin should reach 10.0%. Restore 0.05.

For an optional check with Node.js 20 or later, open a terminal in this example’s folder and run `node check.mjs` to test every frame width.
