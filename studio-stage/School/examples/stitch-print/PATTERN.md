# Make the key survive a gray print

These two different colors both become gray 105 in this preview. Comparing their original RGB values would count two cues where the printed chart has only one.

`printChart` in `rule.js` (lines 3–22)

```js
const yarns = [
  { name: "Pine", rgb: [18, 129, 118], mark: "ring" },
  { name: "Berry", rgb: [235, 67, 100], mark: "bar" }
];

function grayscale([r, g, b]) {
  const ink = Math.round(.2126 * r + .7152 * g + .0722 * b);
  return [ink, ink, ink];
}

// A stitch and its key must use exactly the same visible cues.
function printChart(gray, marked) {
  const keys = yarns.map(yarn => ({
    name: yarn.name,
    color: gray ? grayscale(yarn.rgb) : yarn.rgb,
    mark: marked ? yarn.mark : ""
  }));
  const signatures = keys.map(key => key.color.join(",") + "/" + key.mark);
  return { keys, distinct: new Set(signatures).size };
}

const plain = printChart(true, false)
console.log(plain.keys[0].color[0], plain.distinct, printChart(true, true).distinct) // 105 1 2
```

On a seating chart, use the same seat-type record to draw a symbol on each seat and beside its name in the key. Print at actual size. Two distinct codes can still look identical if a thin ring fills in.
