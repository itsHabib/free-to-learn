# Catch what a fast move crosses

A dash from 0 to 80 misses a coin at 40 if you inspect only the endpoints. Extending the path forever also collects one at 100. Limit the check to this move.

`closest` in `rule.js` (lines 27–36)

```js
function closest(start, end, star, path) {
  if (!path) return end
  const dx = end.x - start.x
  const dy = end.y - start.y
  const length2 = dx * dx + dy * dy
  if (length2 === 0) return end
  const along = (star.x - start.x) * dx + (star.y - start.y) * dy
  const fraction = Math.max(0, Math.min(1, along / length2))
  return { x: start.x + fraction * dx, y: start.y + fraction * dy }
}

const start = { x: 0, y: 0 }, end = { x: 80, y: 0 }
function caught(coin) {
  const p = closest(start, end, coin, true)
  return Math.hypot(coin.x - p.x, coin.y - p.y) <= 5
}
console.log(caught({ x: 40, y: 5 }), caught({ x: 100, y: 0 })) // true false
```

For a comet gathering sparks, compare each spark with the comet’s last and current positions in the same game units. Use the combined radii as the hit distance. Start a fresh path after a teleport so it leaves no trail of accidental pickups.
