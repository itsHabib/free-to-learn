// Measure from the point the camera aims at. The x axis points right,
// y points up and z points toward the camera at (0, 0, distance).
// World coordinates are metres. The focal length and frame use picture pixels.
const Framing = (() => {
  const inset = 0.05
  const focal = 640 // Double this when doubling the 672-pixel crop height.

  function project(point, distance) {
    const scale = focal / (distance - point.z)
    return { x: point.x * scale, y: point.y * scale }
  }

  function fitDistance(point, width, height) {
    const halfWidth = width * (0.5 - inset)
    const halfHeight = height * (0.5 - inset)
    const across = focal * Math.abs(point.x) / halfWidth
    const down = focal * Math.abs(point.y) / halfHeight
    return point.z + Math.max(across, down)
  }

  function frame(points, width, height, repair) {
    let distance = 52
    if (repair) {
      for (const point of points) {
        distance = Math.max(distance, fitDistance(point, width, height))
      }
    }
    let margin = 0.5
    let tailClipped = false
    for (const point of points) {
      const { x, y } = project(point, distance)
      if (x < -width / 2) tailClipped = true
      margin = Math.min(margin, 0.5 - Math.abs(x) / width, 0.5 - Math.abs(y) / height)
    }
    return { distance, margin, tailClipped }
  }

  return { project, fitDistance, frame }
})()
