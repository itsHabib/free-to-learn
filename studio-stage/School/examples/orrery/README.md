# The missing moon

You’re making a star chart. The little blue moon, Moss, can disappear behind an orange planet while its name floats over the planet’s face. How can a label know when to disappear?

Open **index.html** in a browser. Everything runs locally. An orrery is a model that shows how objects orbit one another. This one has a fictional 24-second orbit.

## Stand in three places

Keep the clock at zero and choose **Check depth**. Turn the camera by dragging or focusing the sky and pressing the arrow keys. Turning the camera pauses playback.

| Camera | Depth of Moss | Nearest planet surface on the same line | Label |
| --- | --- | --- | --- |
| Start, 0° | −2.10 | 0.85 | Hidden |
| Side, 90° | 0.00 | The line misses the planet | Visible |
| Other side, 180° | 2.10 | 0.85 | Visible |

Numbers increase toward you. At Start you encounter the planet at 0.85 before reaching the moon at −2.10. Walking around to the other side changes which object you see first, even though the clock still reads zero.

## Work through one point

Read `optics.js`. The camera uses parallel lines of sight. All the points on one such line have the same horizontal and vertical coordinates, which we call x and y. They differ in depth, z. In this view the planet is a sphere of radius one centred at zero. On its surface, x² + y² + z² = 1.

At Start the moon centre is at x = 0 and y ≈ 0.52. Take a line through that spot and solve for the planet’s depth. The square root of 1 − 0² − 0.52² is about 0.85. We choose the positive root because that side faces the viewer. A negative number under the root would mean the line missed the planet.

The test uses the centre of the moon. If you turn slowly near the edge, a sliver can appear before the label does.

## Move the label without moving its target

In `chart.js`, `label` leaves both SVG circles at the projected pixel. The text switches sides when the moon moves near the right edge. Try changing the switch from 60% of the width to 50%. Turn slowly through the middle of the picture. The text can jump across the moon while the pointer stays attached.

With Node.js 20 or later, run `node check.mjs` here. The pair at the end of the file shares the exact same screen position but has opposite visibility. Try deleting the z comparison and see which assertion catches it. Restore the line before borrowing the example.
