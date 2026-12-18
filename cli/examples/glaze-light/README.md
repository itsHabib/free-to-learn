# Light the glaze

A customer should be able to see the whole outline of a vase against a dark wall. Open `index.html` and move the main lamp from **Left** to **Right**. Which edge disappears? Choose **Add rim light** with the main lamp in the same place.

## From slider to lamp

A direction uses three numbers in order. Positive x points right, positive y points up and positive z points toward you. For example, (1, 0, 0) points straight right.

Choose **Right**. The slider puts the main lamp 55° to the right of the front. JavaScript’s angle functions use radians, so `lamps` in `rule.js` converts the angle with `55 * Math.PI / 180`, about 0.96 radians.

Imagine looking down at the lamp from above. Its sideways reach is `Math.sin(radians)`, about 0.82. Its reach toward you is `Math.cos(radians)`, about 0.57. The example sets the upward reach to 0.54. The function `unit` divides all three numbers by the direction’s length to make it one unit long. The result is about (0.72, 0.48, 0.50).

The rear lamp automatically follows the opposite side. In `lamps`, its x value uses the opposite sign. Its negative z value keeps it behind the vase.

## Check one patch

Each patch has a direction pointing straight out of the surface. This is its normal. In `rule.js`, `facing` multiplies matching numbers in the normal and the direction to a lamp, then adds them. This sum is the dot product.

For a patch facing straight right, the main lamp gives 1 × 0.72 + 0 × 0.48 + 0 × 0.50 ≈ 0.72, or 72% of full direct light. A lamp on the left gives a negative sum. We use zero because the light misses the face of that patch.

The readings average many patches along each edge. The ridges point in different directions, so the average can differ from the single patch above. The readings exclude reflections and the faint light from the room.

## Lower the rear light

In `rule.js`, change `.8` to `.4` in `rimPower`. Reload and choose **Left** and **Add rim light**. The right edge should fall from 22% to 11% while the left stays at 82%. Choose **Front**. The rear lamp sits directly behind the vase and misses both measured patches. Restore `.8`.

For an optional check with Node.js 20 or later, open a terminal in this example’s folder and run `node check.mjs`.
