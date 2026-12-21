---
name: glaze-light
description: Reveal an object’s dark outline with a rear lamp while keeping the ridges and highlights of its front surface.
---

# Light a dark silhouette

One bright lamp can leave the far edge of a product invisible against a dark wall. Open `index.html`, set the lamp to **Left** and switch on **Add rim light**. Watch the right edge.

- Take `unit`, `facing`, `lamps` and `direct` from `rule.js`. A normal points out of the surface. A light direction points from that surface toward the lamp. In both, x points right, y up and z toward the viewer. At **Right**, convert 55° to radians with `55 * Math.PI / 180`. `lamps` returns a main direction of about (0.72, 0.48, 0.50).
- Use `unit` to give each direction a length of one. Multiply matching components and add them to measure alignment. This dot product is 0.72 for a patch pointing straight right in the example. Clamp negative values to zero. The rear lamp uses the opposite x sign to follow the shadowed side and negative z to stay behind the vase.
- In `paint.js`, `geometry` saves the visible normals of a ribbed profile. `makeVase` adds reflections separately. The edge readings sample direct light, so a moving highlight cannot change the measurement.
- Keep the unlit wall dark. Use a warm outline against cool glaze, leave space around the shoulders and check both edges at phone size. Keep readings outside the artwork.

In `rule.js`, change the enabled `rimPower` from .8 to .4. With **Left** and **Add rim light**, the right edge should fall from 22% to 11%. The left stays at 82%. Restore the original value. For an optional check with Node.js 20 or later, open a terminal in this example’s folder and run `node check.mjs`.

The model uses distant directional lamps, a fixed view where distance leaves object size unchanged and a painted stand shadow. It omits light bouncing between surfaces and shadows cast by one groove onto another.
