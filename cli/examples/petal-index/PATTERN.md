# Follow an item through a shuffle

After a reorder, the first slot still starts at 20 px. Its new occupant B starts at 90 px. Matching slots makes a swap look like two labels changing in place.

`matchLayouts` in `rule.js` (lines 3–9)

```js
function matchLayouts(first, last, byFlower) {
  const origins = new Map(first.map(item => [item.id, item.x]))
  return last.map((item, index) => {
    const from = byFlower ? origins.get(item.id) : first[index].x
    return { id: item.id, from, to: item.x }
  })
}

const before = [{ id: "A", x: 20 }, { id: "B", x: 90 }]
const after = [{ id: "B", x: 20 }, { id: "A", x: 90 }]
const [b] = matchLayouts(before, after, true)
console.log(b.id, b.from, b.to) // B 90 20
```

Before pinning a chat, record each conversation’s center by ID. Lay out the new row. Offset each chat by `from - to`, then animate that offset to zero. Give a new chat a separate entrance.
