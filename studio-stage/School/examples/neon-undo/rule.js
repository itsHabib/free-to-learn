// Each edit assigns one colour. IDs identify edits, even if two name the same light.
function restore(original, edits, undoId, onlyOne) {
  const sign = { ...original }
  for (const edit of edits) {
    if (edit.id === undoId && !onlyOne) break
    if (edit.id !== undoId) sign[edit.light] = edit.colour
  }
  return sign
}
