# Count both partly visible rows

An 80 px window fits two 40 px rows exactly until you scroll one pixel. At 41 px down, indices 1, 2 and 3 are all visible, counting from zero. Drawing two rows clips the bottom one.

`shelves` in `rule.js` (lines 2–12)

```js
const neighbors = 1

function shelves(top, height, rowHeight, count, windowed, extra = neighbors) {
  const first = Math.max(0, Math.floor(top / rowHeight))
  const end = Math.min(count, Math.ceil((top + height) / rowHeight))
  return {
    first, end,
    startAt: windowed ? Math.max(0, first - extra) : 0,
    stopAt: windowed ? Math.min(count, end + extra) : count
  }
}

const r = shelves(41, 80, 40, 500, true)
console.log(r.first, r.end, r.startAt, r.stopAt) // 1 4 0 5
```

For a 500-row sound library, keep a 20,000 px scroll area. Draw indices from startAt to just before stopAt, including one spare row each side. Place each at its index times 40 px. This shortcut assumes every row has the same height.
