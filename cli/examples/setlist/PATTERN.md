# Keep the selection when rows move

B starts in the last row. After sorting, that row holds C and searching for the title Rain finds A first. Save the recording ID before sorting.

`markedTake` in `setlist.js` (lines 20–24, 60–62)

```js
function cueSheet(order) {
  const rows = [...tracks]
  if (order === 'title') rows.sort((a, b) => a.title.localeCompare(b.title))
  return rows
}

function markedTake(rows, id, oldRow, byTake) {
  return byTake ? id : rows[oldRow].id
}

const tracks = [
  { id: "A", title: "Rain" },
  { id: "C", title: "Wind" },
  { id: "B", title: "Rain" }
]
const sorted = cueSheet("title")
const byTitle = sorted.find(t => t.title === "Rain").id
console.log(markedTake(sorted, "B", 2, false), byTitle, markedTake(sorted, "B", 2, true)) // C A B
```

For an avatar gallery, keep the selected design’s ID across filters and sorting. Render the preview from that ID and mark its visible tile if present. A hidden selection can be shown again without silently switching to the first result.
