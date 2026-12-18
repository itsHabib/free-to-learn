# Undo one choice and keep the next one

Two edits can touch the same part. Reverting the first to its original value would erase the later choice. Replay the remaining assignments from the original state in order.

`restore` in `rule.js` (lines 2–9)

```js
function restore(original, edits, undoId, onlyOne) {
  const sign = { ...original }
  for (const edit of edits) {
    if (edit.id === undoId && !onlyOne) break
    if (edit.id !== undoId) sign[edit.light] = edit.colour
  }
  return sign
}

const edits = [
  { id: 1, light: "ink", colour: "red" },
  { id: 2, light: "ink", colour: "blue" }
]
const pick = id => restore({ ink: "black" }, edits, id, true).ink
console.log(pick(1), pick(2)) // blue red
```

For a poster editor, store a unique edit ID, the layer ID and the chosen font. Rebuild the preview without the selected edit. This works for absolute choices. A command like “make it larger” would need to run again against the new state.
