// Distances in metres. Start on the approach, close enough for detail.
const midpoint = 50
const margin = 4

function detailAt(distance, previous, split, gap = margin) {
  if (!split) return distance <= midpoint
  if (distance <= midpoint - gap) return true
  if (distance >= midpoint + gap) return false
  return previous
}

function walk(distances, split, gap = margin) {
  let detail = true
  let switches = 0
  return distances.map(distance => {
    const next = detailAt(distance, detail, split, gap)
    if (next !== detail) switches++
    detail = next
    return { distance, detail, switches }
  })
}
