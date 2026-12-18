# Orbit the subject even when it moves off center

At zero degrees any pivot looks right. At a quarter turn around the room’s center, a subject at x = 4 loses the crosshair. Rotating around the subject keeps the aim at 4.

`view` in `rule.js` (lines 4–21)

```js
  const distance = 8.3;

  // Start facing the axle. Turn both the camera and its aim around a pivot.
  // A point on the pivot stays where it was.
  function view(degrees, boxX, repaired) {
    const angle = degrees * Math.PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle);
    const pivotX = repaired ? boxX : 0;
    function turn(x, y, z) {
      const offset = x - pivotX;
      return [pivotX + c * offset + s * z, y, c * z - s * offset];
    }
    return {
      eye: turn(boxX, 0.7, distance),
      target: turn(boxX, 0, 0),
      fov: 32,
    };
  }

const wrong = view(90, 4, false)
const fixed = view(90, 4, true)
console.log(Math.round(wrong.target[0]), fixed.target[0], fixed.eye[0]) // 0 4 12.3
```

For a figurine shelf, set the pivot to the chosen toy’s center. Subtract that point from both eye and aim, turn those offsets, then add the point back. Switch toys while looking from the side to expose a stale pivot.
