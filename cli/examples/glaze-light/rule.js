// Surface directions and light directions are unit vectors.
// x points right, y points up and z points toward the viewer.
const Studio = (() => {
  function unit(x, y, z) {
    const length = Math.hypot(x, y, z)
    return { x: x / length, y: y / length, z: z / length }
  }

  function lamps(angle, repair) {
    // Positive angles turn right from the front. JavaScript uses radians.
    // The rear lamp follows the opposite side and stays behind the vase.
    const radians = angle * Math.PI / 180
    return {
      key: unit(Math.sin(radians), .54, Math.cos(radians)),
      rim: unit(-Math.sin(radians), .26, -.63),
      rimPower: repair ? .8 : 0
    }
  }

  // A patch facing away gets no direct light from this lamp.
  function facing(normal, lamp) {
    const dot = normal.x * lamp.x + normal.y * lamp.y + normal.z * lamp.z
    return Math.max(0, dot)
  }

  function direct(normal, lights) {
    const main = facing(normal, lights.key)
    const edge = facing(normal, lights.rim) * lights.rimPower
    return { main, edge }
  }

  return { unit, lamps, facing, direct }
})()
