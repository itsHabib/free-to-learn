# Shrink the scene without losing the tap

At 320 px wide, 8% rounds to a 26 px square. A tap 20 px from center misses. A 48 px floor keeps it inside, provided the drawing and the hit test use the same size.

`buttonSize` in `rule.js` (lines 2–13)

```js
const minimum = 48

function buttonSize(width, protect, floor = minimum) {
  const scaled = Math.max(24, Math.round(width * 0.08))
  return protect ? Math.max(floor, scaled) : scaled
}

// The left and top edges belong to a square. The right and bottom edges do not.
function inside({ x, y }, size) {
  const half = size / 2
  return x >= -half && x < half && y >= -half && y < half
}

const tap = { x: 20, y: 0 }
console.log(inside(tap, buttonSize(320, false)), inside(tap, buttonSize(320, true))) // false true
```

For a phone slideshow, put the arrows in an overlay measured in CSS pixels. Subtract each button’s center from the tap before testing it. Reserve room for both full squares even when the photo narrows.
