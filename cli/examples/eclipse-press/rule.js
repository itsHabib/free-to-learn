// A drawing area in CSS pixels and a requested number of samples per axis.
const pixelLimit = 576000

function bitmap(width, height, density, capped, limit = pixelLimit) {
  const maxScale = Math.sqrt(limit / (width * height))
  const scale = capped ? Math.min(density, maxScale) : density
  // If one side rounds up to a single pixel, the other still has to fit.
  const longest = capped ? limit : Infinity
  return {
    width: Math.min(longest, Math.max(1, Math.floor(width * scale))),
    height: Math.min(longest, Math.max(1, Math.floor(height * scale)))
  }
}
