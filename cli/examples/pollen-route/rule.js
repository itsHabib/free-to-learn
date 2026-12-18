// Each stop marks the centre of a 180 by 140 sprite, including the wings and antennae.
const margin = 10

function patch(point, padding) {
  return {
    x: point.x - 90 - padding,
    y: point.y - 70 - padding,
    width: 180 + 2 * padding,
    height: 140 + 2 * padding
  }
}

function patches(from, to, both, padding = margin) {
  if (from.x === to.x && from.y === to.y) return []
  const dirty = both ? [from, to] : [to]
  return dirty.map(point => patch(point, padding))
}
