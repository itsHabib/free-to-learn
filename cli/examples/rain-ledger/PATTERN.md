# Show silence and missing sound differently

A zero is a measurement. A missing sample ends the line. Dropping both as falsy values loses a real zero and can connect points across a gap.

`rainfall` in `rule.js` (lines 3–20)

```js
function rainfall(readings, leaveGaps) {
  const segments = []
  const dry = []
  const missing = []
  let line = []
  readings.forEach((reading, day) => {
    if (reading === null) missing.push(day)
    const mm = reading === null && !leaveGaps ? 0 : reading
    if (mm === null) {
      line = []
      return
    }
    if (line.length === 0) segments.push(line)
    line.push({ day, mm })
    if (mm === 0) dry.push(day)
  })
  return { segments, dry, missing }
}

const r = rainfall([8, 0, null, 5], true)
console.log(r.dry[0], r.missing[0], r.segments[1][0].day) // 1 2 3
```

For an audio meter history, map dry to silent and day to sample index. Draw each segment as its own path, including a dot for a single reading. Here silence belongs at index 1 and the last dot stays at index 3.
