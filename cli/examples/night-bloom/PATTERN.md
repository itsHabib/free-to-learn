# Find the width where the row stops fitting

Decide from both controls at their natural width plus the gap. Measuring an already wrapped button makes it seem small enough to fit back on the same row.

`arrange` in `rule.js` (lines 4–8)

```js
function arrange(available, count, gap, action, allowStack) {
  const required = count + gap + action;
  const missing = Math.max(0, required - available);
  return { required, missing, stack: allowStack && missing > 0 };
}

const row = width => arrange(width, 72, 16, 152, true)
console.log(row(240).stack, row(239).stack, row(239).missing) // false true 1
```

For a basket total and checkout button, measure the formatted price and full button including padding. Compare against the basket’s inner width. Try a four-digit price in the same window. The row may need to stack even when the viewport stays put.
