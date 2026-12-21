# Cross zero without taking a lap

The endpoints 15° and 345° are 30° apart on a circle. Subtracting them directly sends the pointer 330° clockwise. Use a signed step and give an exact half turn a consistent direction.

`shortTurn` in `rule.js` (lines 2–9)

```js
function heading(degrees) {
  return ((degrees % 360) + 360) % 360
}

function shortTurn(from, to) {
  const clockwise = heading(to - from)
  return clockwise > 180 ? clockwise - 360 : clockwise
}

console.log(shortTurn(15, 345), shortTurn(345, 15), shortTurn(0, 180)) // -30 30 180
```

For a 12-item radial menu, multiply each slot number by 30°. Animate from the current angle to that angle plus the signed step. Wrap the displayed number only, so the animation can pass through negative angles.
