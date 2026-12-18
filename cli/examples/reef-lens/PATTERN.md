# Zoom around a detail after panning

A cursor at x = 100 over a picture shifted 20 px right at 2× points to image x = 40. Reusing the shift at 3× sends the detail to 140. Solve for a fresh shift on both axes.

`zoomAt` in `rule.js` (lines 2–19)

```js
function project(view, point) {
  return {
    x: point.x * view.scale + view.x,
    y: point.y * view.scale + view.y
  }
}

// The anchor is where the picture should stay still in the viewing window.
function zoomAt(view, anchor, scale) {
  if (!(scale > 0 && view.scale > 0)) throw new RangeError('Use positive scales.')
  const pictureX = (anchor.x - view.x) / view.scale
  const pictureY = (anchor.y - view.y) / view.scale
  return {
    scale,
    x: anchor.x - pictureX * scale,
    y: anchor.y - pictureY * scale
  }
}

const anchor = { x: 100, y: 50 }
const next = zoomAt({ x: 20, y: -10, scale: 2 }, anchor, 3)
const detail = project(next, { x: 40, y: 30 })
console.log(next.x, next.y, detail.x, detail.y) // -20 -40 100 50
```

For a comic reader, subtract the panel’s top-left corner from the pointer position. Pass the result as the anchor and the new absolute scale to zoomAt. Draw with the returned shift in panel pixels. Zoom out at the same point to check the return trip.
