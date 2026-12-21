# Budget pixels before allocating the canvas

Doubling density multiplies area by four. A 400 × 200 panel at 3× would need 720,000 pixels. A 320,000 pixel budget buys exactly 2× on both axes.

`bitmap` in `rule.js` (lines 2–13)

```js
const pixelLimit = 576000

function bitmap(width, height, density, capped, limit = pixelLimit) {
  const maxScale = Math.sqrt(limit / (width * height))
  const scale = capped ? Math.min(density, maxScale) : density
  // If one side rounds up to a single pixel, the other still has to fit.
  const longest = capped ? limit : Infinity
  return {
    width: Math.min(longest, Math.max(1, Math.floor(width * scale))),
    height: Math.min(longest, Math.max(1, Math.floor(height * scale)))
  }
}

const size = bitmap(400, 200, 3, true, 320000)
console.log(size.width, size.height, size.width * size.height) // 800 400 320000
```

For an animated album cover, keep CSS size fixed and set the canvas drawing dimensions from bitmap. After resizing, set the drawing transform from each actual pixel count divided by its CSS dimension. That accounts for rounding on odd sizes.
