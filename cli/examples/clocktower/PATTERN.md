# Give a switch two thresholds

If a camera wobbles around 50 m, one cutoff makes detail flicker. Add detail at 46 m and drop it at 54 m. At 50 m the last decision wins.

`detailAt` in `rule.js` (lines 2–10)

```js
const midpoint = 50
const margin = 4

function detailAt(distance, previous, split, gap = margin) {
  if (!split) return distance <= midpoint
  if (distance <= midpoint - gap) return true
  if (distance >= midpoint + gap) return false
  return previous
}

let on = false
const step = d => (on = detailAt(d, on, true))
console.log(step(50), step(46), step(50), step(54)) // false true true false
```

For a jump-to-latest button in a chat, measure distance from the bottom. Show it beyond 80 px and hide it within 40 px. Save the previous visibility in between so a new line of text can’t toggle it back and forth.
