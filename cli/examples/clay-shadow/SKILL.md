---
name: clay-shadow
description: Ground a bouncing object by tracing its shadow onto a plane and separating the shadow from the moving object.
---

# Keep a shadow on the ground

A shadow that travels up the screen with a bouncing ball can make the ball look stuck to the court. Open `index.html` and compare **Contact** with **High**. Choose **Cast on court** and repeat.

- Take `pose` from `rule.js`. The sun angle is measured up from the ground. JavaScript’s angle functions use radians, so convert 60° with `60 * Math.PI / 180`. For each centimetre right, the ray drops `Math.tan(angle)` centimetres. At 60° this ratio is about 1.73. A centre height of 7.3 cm puts the shadow 7.3 ÷ 1.73 ≈ 4.2 cm right of the landing spot.
- The sine measures the ray’s downward travel per centimetre along the ray. At 60°, `Math.sin(angle)` is about 0.866. The oval’s horizontal radius is 3.3 ÷ 0.866 ≈ 3.81 cm. Looking down at 24° shortens the other radius to `3.3 * Math.sin(24 * Math.PI / 180)`, about 1.34 cm. In `paint.js`, `castShadow` draws the oval and adds shade near contact.
- Keep a fixed court mark under the shadow. Separate a light ball from a textured ground. Size the scene for the highest ball and the longest shadow, then check both positions on a phone.

Change the lift multiplier in `softness` from .09 to .02 in `rule.js`. At **High** with **Cast on court** and a 45° sun, the right edge should sharpen. The shadow centre remains 7.3 cm right of the landing spot. Restore .09. For an optional check with Node.js 20 or later, open a terminal in this example’s folder and run `node check.mjs`.

The geometry assumes a sphere above level ground and parallel sunlight from the left. Objects keep the same size at every distance in this view, called an orthographic view. For sloping ground, calculate where the light ray meets that slope. The soft edge and contact shade are visual approximations.
