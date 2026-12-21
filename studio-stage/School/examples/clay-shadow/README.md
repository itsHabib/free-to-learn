# On the line

A tennis replay needs to show how far a ball has risen. Open `index.html` and alternate between **Contact** and **High**. The landing spot is directly under the ball on the horizontal white line. With **Follow ball**, the shadow rides up with the ball. What happens to the gap between them?

Choose **Cast on court** at the same height. The shadow centre stays on the line and moves right of the landing spot. Return to **Contact**. Both methods now give the same picture.

## Trace the light

In `rule.js`, `pose` adds the radius to the gap under the ball. At **High** the centre is 4 + 3.3 = 7.3 cm above the court. At 45° a ray from the left goes 1 cm right for each centimetre it drops. That puts the shadow centre 7.3 cm right of the landing spot.

Try **High** with **Cast on court** and set the sun to 60°. The slider measures degrees above the ground. JavaScript’s angle functions take a different unit called radians. Convert degrees with `60 * Math.PI / 180`, about 1.047 radians.

The ray’s drop per centimetre to the right is the tangent of that angle. Here `Math.tan(60 * Math.PI / 180)` gives about 1.73. So the ray travels 7.3 ÷ 1.73 ≈ 4.2 cm right. With the sun straight overhead at 90°, it falls straight down.

## Change the edge

In `rule.js`, change `.09` to `.02` in `softness`. Reload and choose **High** and **Cast on court** at 45°. Compare the shadow’s right edge, clear of the ball. It should sharpen while the centre stays 7.3 cm right of the landing spot. Restore `.09`.

For an optional check with Node.js 20 or later, open a terminal in this example’s folder and run `node check.mjs`.

This camera keeps objects the same size as they move farther away. The light direction sets the shadow’s position and shape. Softness and the small dark patch at contact are drawing choices.
