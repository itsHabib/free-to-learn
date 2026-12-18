// One unit is 1/800 of the stage width. The target has four scoring rings.
const kick = 32
const duration = 360

function points(x, y) {
  const distance = Math.hypot(x, y)
  if (distance <= 28) return 100
  if (distance <= 74) return 75
  if (distance <= 128) return 50
  if (distance <= 176) return 25
  return 0
}

// The scoring circle is 352 stage units wide. Its box includes the current kick.
function hitPosition(box, x, y) {
  const unitsPerPixel = 352 / box.width
  return {
    x: (x - box.left - box.width / 2) * unitsPerPixel,
    y: (y - box.top - box.height / 2) * unitsPerPixel,
  }
}

// Start with a sideways kick, then swing back and settle.
function offsets(score, time, pinned, strength = kick) {
  const age = Math.max(0, Math.min(duration, time))
  const fade = (1 - age / duration) ** 2
  const wave = Math.cos((Math.PI * age) / 60)
  const world = Math.round(((strength * score) / 100) * fade * wave) || 0
  return { world, board: pinned ? 0 : world }
}
