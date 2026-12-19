---
name: pollen-route
description: Remove ghost trails from a canvas by tracking the old and new bounds of a moving illustration and redrawing small patches.
---

# Keep the last position

Use this for a retained picture where a moving object leaves marks. In `index.html`, take **Next hop** and compare **Arrival only** with **Both ends**. See how the departure patch uncovers the flower.

1. Take `patch` and `patches` from `rule.js`. Save the old centre before updating the object. Adapt the half sizes to the artwork and allow space for strokes, shadows and rotation. Mark the two rectangles that need fresh pixels. Identical positions can skip a redraw if the drawing itself stays unchanged.
2. Read `move` in `app.js`. It copies the clean garden from `paintGarden` in `garden.js` and draws the bee once. A sprite is a separate picture you can move, here the bee. If it is the only moving part, copy clean garden pixels over its old spot, then draw the bee directly wherever it lands. That shortcut assumes your drawing code can touch any pixel. For a renderer that clips all drawing to dirty rectangles, include both ends and repaint every intersecting layer in order.
3. Keep the garden and outlines in one coordinate system. The canvas and the SVG both use 1,000 × 640. Scale them together on a phone. Keep the high-contrast dashed outlines optional and the counts in page text.

Change `margin` from 10 to 20 in `rule.js`. Reload with **Both ends** on hop 1. Two 220 × 180 copies add up to 79,200 pixels. The garden should still have one bee. Restore the margin and run `node check.mjs` with Node.js 20 or later.

This route has separate patches inside the canvas. Clip at the edges in a free-moving scene. Overlap counts twice if copied twice. Full redraw may cost less when many patches overlap. Profile the actual scene.
