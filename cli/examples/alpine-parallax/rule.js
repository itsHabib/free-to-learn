// Take a positive step to the right. A positive result moves a layer right.
// Each layer has one distance in metres, measured forward from the camera.
const Parallax = (() => {
  const focal = 960 // picture pixels
  const tramDepth = 12
  const pineDepth = 6
  const peakDepth = 48

  function shift(step, depth) {
    const slide = -step * focal / depth
    const recenter = step * focal / tramDepth
    return slide + recenter
  }

  function layers(step, repair) {
    // The flat backdrop treats every part of the scenery like a nearby pine.
    const backdrop = depth => shift(step, repair ? depth : pineDepth)
    return {
      peak: backdrop(peakDepth),
      ridge: backdrop(24),
      trees: backdrop(pineDepth),
      tram: shift(step, tramDepth)
    }
  }
  return { shift, layers }
})()
