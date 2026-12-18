---
name: airship-frame
description: Keep a 3D product or illustration inside changing portrait and landscape crops with a perspective camera.
---

# Fit a perspective view

A wide object can fit at desktop size and lose its nearest tip on a phone. Open `index.html`, compare **Wide** with **Portrait**, then try **Fit the ship** at the same width.

- Take `project`, `fitDistance` and `frame` from `rule.js`. Measure from the point the camera aims at. A model corner, or vertex, at `{ x: 9, y: 2, z: 3 }` is 9 m right, 2 m up and 3 m toward the camera.
- Convert your model to that view before the calculation. In `paint.js`, `build` uses one vertex list for fitting and drawing. Include fins, handles and other protrusions. Leave clearance for stroke width.
- A point closer to the camera takes up more of the frame. Add its z coordinate to the distance needed to clear the sides or the top and bottom. Use the largest distance across all vertices. Replace the 52 m starting value with your own starting view.
- The focal length sets magnification in picture pixels. The model uses 640 for a drawing height of 672 pixels inside the crop. If that height doubles, use 1,280 for the same vertical view. Measure the new width and repeat the fit. Keep the subject bright, show cropped material under a dim mask and put the margin reading outside the picture.

Change `inset` from 0.05 to 0.1 in `rule.js`. Reload and choose **Portrait** with **Fit the ship**. The margin should grow from 5.0% to 10.0%. Switch back to **Stay at 52 m**. Both ends should still cross the crop. Restore the original inset. For an optional check with Node.js 20 or later, open a terminal in this example’s folder and run `node check.mjs`.

This rule assumes a centred rectangular frame, a fixed aim and room to retreat. A 3D renderer may also hide points closer than its near limit or beyond its far limit. Check both limits after you move the camera.
