# Move the crop until it hits an edge

Keep the chosen point in the original image’s pixels. Centering this crop on y = 40 would put its top at −110. Stop at the top edge and leave 40 px above the subject.

`coverCrop` in `rule.js` (lines 4–13)

```js
function coverCrop(width, height, ratio, focus, follow) {
  if (width <= 0 || height <= 0 || ratio <= 0) throw new RangeError("Use a positive size and ratio.");
  const w = Math.min(width, height * ratio);
  const h = Math.min(height, width / ratio);
  const middle = follow ? focus : { x: width / 2, y: height / 2 };
  const x = Math.max(0, Math.min(middle.x - w / 2, width - w));
  const y = Math.max(0, Math.min(middle.y - h / 2, height - h));
  const gap = Math.min(focus.x - x, x + w - focus.x, focus.y - y, y + h - focus.y);
  return { x, y, w, h, gap };
}

const eyes = { x: 180, y: 40 }
const crop = coverCrop(600, 900, 2, eyes, true)
console.log(crop.y, crop.h, crop.gap) // 0 300 40
```

For a speaker directory, save the eye position once per portrait. Rebuild the source rectangle at each card shape, using width divided by height as the ratio. Draw from the full portrait each time to keep the original detail.
