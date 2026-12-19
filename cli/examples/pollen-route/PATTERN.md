# Erase the old glow as well as the sprite

Repainting only the destination leaves a ghost. A 180 × 140 sprite with a 10 px halo needs a 200 × 160 repair at each end of a jump.

`patches` in `rule.js` (lines 2–17)

```js
const margin = 10

function patch(point, padding) {
  return {
    x: point.x - 90 - padding,
    y: point.y - 70 - padding,
    width: 180 + 2 * padding,
    height: 140 + 2 * padding
  }
}

function patches(from, to, both, padding = margin) {
  if (from.x === to.x && from.y === to.y) return []
  const dirty = both ? [from, to] : [to]
  return dirty.map(point => patch(point, padding))
}

const a = { x: 100, y: 80 }, b = { x: 400, y: 80 }
const [old, next] = patches(a, b, true)
console.log(old.x, next.x, old.width, old.height) // 0 300 200 160
```

For a glowing keyboard focus ring on a canvas, save its bounds before a focus change. Repaint the background and all layers intersecting the two padded areas in draw order. If the glow changes size in place, repaint its full extent even when the center stays put.
