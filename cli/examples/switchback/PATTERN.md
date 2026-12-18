# Keep the next target tappable

A label can fit inside the frame and still cover a second control. The box below spans x = 110–190 and y = 40–70. The dot at (150, 50) forces the label out of the frame.

`placeNote` in `rule.js` (lines 4–26)

```js
function placeNote(map, pin, note, fit, others = []) {
  const inset = 10;
  const gap = pin.radius + 12;
  const above = pin.y - gap - note.height;
  const below = pin.y + gap;
  const centered = pin.x - note.width / 2;
  const leftLimit = map.width - inset - note.width;
  let side = "above";
  let x = centered;
  if (fit) {
    if (leftLimit < inset) return { side: "outside" };
    if (above < inset && below + note.height > map.height - inset) return { side: "outside" };
    if (above < inset) side = "below";
    x = Math.max(inset, Math.min(centered, leftLimit));
  }
  const y = side === "above" ? above : below;
  // Other stops must remain available even when the note itself fits.
  const overlaps = other =>
    other.x + other.radius > x && other.x - other.radius < x + note.width &&
    other.y + other.radius > y && other.y - other.radius < y + note.height;
  if (fit && others.some(overlaps)) return { side: "outside" };
  return { side, x, y, pointer: pin.x - x };
}

const panel = { width: 200, height: 140 }
const dot = { x: 170, y: 20, radius: 8 }
const tag = { width: 80, height: 30 }
const free = placeNote(panel, dot, tag, true)
const other = { x: 150, y: 50, radius: 6 }
console.log(free.side, free.pointer, placeNote(panel, dot, tag, true, [other]).side) // below 60 outside
```

For a color palette, pass the other swatches as obstacles. Place the pointer 60 px from the label’s left edge in the open case. For outside, show the name in a reserved caption row so the next color is still reachable.
