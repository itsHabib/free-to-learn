---
name: orrery
description: Keep a 3D marker attached to its target and hide it when another object blocks the view. Use for orbit cameras, labels and resize bugs.
---

# A label for a moving moon

A moon passes behind a planet. The label still appears on top of the planet because the drawing code threw away depth. Find the object’s centre in the camera view, decide if it can be seen, then place the label.

1. Open `index.html`. At zero seconds switch from Always to Check depth. Try the three camera buttons. Only the first should hide the label.
2. Read `optics.js` first. `observe` reads one position at one instant. `camera` keeps three coordinates. `cover` checks the point against the near side of the planet. `project` turns the first two coordinates into display pixels.
3. Borrow the selection and drawing order from `draw` and `label` in `chart.js`. Position the pointer from the target. Adjust the text separately. Resize the overlay with the picture. `paint.js` is optional artwork.

For an existing scene, use its own camera, depth convention and visibility test. This example uses parallel rays and a sphere of radius one, with positive z toward the viewer. It tests the centre of the moon. A thin visible crescent can remain when the centre is hidden.

**Try a change.** Add a camera preset at 45° alongside the three `data-yaw` buttons. At zero seconds the line to the moon should miss the planet. Narrow the window and check that the pointer still touches the centre. Run `node check.mjs` with Node.js 20 or later for the original cases.

## Borrow the look

In `style.css` compare the dark sky to the light controls. The sky is for
the moving object. The explanation stays outside it. Use one bright
color to connect the moon, its label and its depth reading. Make the
text shorter before shrinking it. Check the narrowest view with the moon
on both edges.
