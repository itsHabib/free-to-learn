---
name: alpine-parallax
description: Give a layered illustration depth during a sideways camera move while keeping a chosen subject centred.
---

# Hold one subject in frame

A flat backdrop ties the nearest tree to the farthest peak. Open `index.html`, choose **Right 2 m** and switch between **One layer** and **By depth**. Compare the peak’s position against the red tram.

1. Take `shift` from `rule.js`. The focal length sets the scale of the slide in picture pixels. With the chosen 960 pixels, a 2 m step right moves a peak 48 m away by 2 × 960 ÷ 48 = 40 pixels left. To keep the tram centred, undo its own 160-pixel slide on every layer.
2. Follow `layers` to put the held subject at one depth. Set nearer and farther layers from the scene. Render back to front. In `paint.js`, `makeScene` draws each plane once and slides those pictures for each input.
3. Draw extra scenery beyond both sides. Allow at least the maximum absolute shift. Keep the tram readable on a phone by checking the farthest left and right steps. Use light distant ridges and stronger foreground silhouettes. Keep the measurements in the same picture pixels as the calculation.

Change `peakDepth` from 48 to 12 in `rule.js`. At **Right 2 m** with **By depth**, the peak and tram should both stay still and the pines should move 160 pixels left. **One layer** should still move both pines and peak 160 pixels left. Restore the depth. For an optional check with Node.js 20 or later, open a terminal in this example’s folder and run `node check.mjs`.

This view slides sideways. Each layer stays flat and holds one distance, so turning to see another side of the tram requires a different model.
