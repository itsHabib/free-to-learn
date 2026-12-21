# Share the moment across two time scales

Halfway through a 20–40 second detail is 30 seconds. Copying the same fraction into a 120 second overview points at 60 seconds, even when both panels are equally wide.

`timeAt` in `rule.js` (lines 3–9)

```js
function fractionAt(time, [start, end]) {
  return (time - start) / (end - start)
}

function timeAt(fraction, [start, end]) {
  return start + fraction * (end - start)
}

const t = timeAt(0.5, [20, 40])
console.log(t, fractionAt(t, [0, 120])) // 30 0.25
```

In a podcast editor, turn the pointer’s fraction of the detail strip into a time once. Save that time. On resize, recompute each cursor from the strip’s time range and new width. Hide a cursor whose fraction falls outside 0–1.
