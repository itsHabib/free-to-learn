# Keep the peak a reader needs to find

A burst of 12 between zeros averages out to 3 here, matching four steady readings of 3. Drawing only the mean hides which group crossed a limit of 10.

`summarize` in `rule.js` (lines 2–5)

```js
function summarize(counts, peak) {
  if (peak) return Math.max(...counts)
  return counts.reduce((sum, count) => sum + count, 0) / counts.length
}

const burst = [0, 0, 12, 0]
const steady = [3, 3, 3, 3]
console.log(summarize(burst, false), summarize(steady, false)) // 3 3
console.log(summarize(burst, true), summarize(steady, true)) // 12 3
```

For a piano roll squeezed into a thumbnail, count simultaneous notes per beat. Use the peak for each column to flag dense chords, then let a tap reveal the beats behind that peak. A mean answers a different question about sustained activity.
