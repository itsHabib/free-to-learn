// Coordinates in metres. x runs along the track, y is height,
// and positive z is the bridge closer to the viewer.
const stopX = 8
const lane = 4.6
const dark = 0x171c36
const steel = 0x6079a2
const brass = 0xf2b564
const ivory = 0xffe8b6

// Build one car with its nose at the origin. Loft the body between
// horizontal rings to round the corners and bevel the roof.
function tram(enamel, trim) {
  const car = new Mesh()
  function ring(y, inset) {
    const radius = 0.55 - inset
    const points = []
    for (let k = 0; k < 4; k++) {
      const x = k === 0 || k === 3 ? -0.56 : -7.24
      const z = k < 2 ? 0.88 : -0.88
      for (let i = 0; i <= 4; i++) {
        const a = (k + i / 4) * Math.PI / 2
        points.push([x + radius * Math.cos(a), y, z + radius * Math.sin(a)])
      }
    }
    return points
  }
  const sections = [
    [0.32, 0.29], [0.51, 0.09, dark], [0.63, 0.04, trim],
    [0.70, 0, brass], [1.26, 0, enamel], [1.33, 0, ivory],
    [1.56, 0, enamel], [1.64, 0.035, brass], [2.7, 0.08, trim],
    [2.83, 0.02, enamel], [2.91, -0.06, brass], [3.04, -0.075, trim],
    [3.15, 0.01, enamel], [3.23, 0.22, enamel]
  ]
  let lower = ring(...sections[0])
  for (const [height, inset, paint] of sections.slice(1)) {
    const upper = ring(height, inset)
    car.join(lower, upper, paint)
    lower = upper
  }
  car.face(lower, enamel)

  // Sliding doors, amber glass, silhouettes and wheel hubs.
  car.box(-3.9, 0.36, 0, 6.8, 0.37, 2, dark)
  for (const side of [-1, 1]) {
    for (const x of [-6.62, -5.56, -4.5, -3.44, -2.38, -1.24]) {
      const door = x === -5.56 || x === -1.24
      const glow = x === -4.5 || x === -1.24 ? 0xffd372 : 0xffeeae
      if (door) {
        car.box(x, 1.65, side * 1.435, 1.02, 2.12, 0.055, trim)
        car.box(x, 1.65, side * 1.47, 0.91, 2.02, 0.04, enamel)
        car.box(x, 0.74, side * 1.5, 1.05, 0.08, 0.08, brass)
      }
      const z = side * (door ? 1.49 : 1.4)
      car.box(x, 2.15, z, 0.96, 0.97, 0.035, dark)
      car.box(x, 2.15, z + side * 0.025, 0.82, 0.82, 0.04, glow, 0.95)
      car.box(x, 2.48, z + side * 0.06, 0.87, 0.06, 0.04, trim)
      if (door) {
        car.box(x, 1.66, z + side * 0.07, 0.055, 2, 0.04, trim)
      } else {
        car.box(x - 0.1, 1.87, z + side * 0.055, 0.25, 0.24, 0.025, 0xa35543)
        car.rod([x-0.1, 2, z], [x-0.1, 2, z+side*0.085], 0.113, 0x783342)
      }
    }
    for (const x of [-6.55, -5.44, -2.4, -1.32]) {
      const z = side * 0.92
      car.rod([x, 0.39, z], [x, 0.39, z * 1.3], 0.39, dark, 0, 14)
      car.rod([x, 0.39, z], [x, 0.39, z * 1.35], 0.21, steel)
    }
    for (const x of [-0.08, -7.72]) {
      const front = x > -1
      const sign = front ? 1 : -1
      car.box(x, 2.15, side * 0.41, 0.06, 0.94, 0.74, dark)
      car.box(x + 0.037 * sign, 2.18, side * 0.41, 0.035, 0.78, 0.65, 0x7dd7ee, 0.35)
      const light = [x + sign * 0.08, 1.04, side * 0.72]
      car.rod([x, 1.04, light[2]], light, 0.24, brass, 0, 16)
      car.rod(light, [light[0]+0.025*sign, 1.04, light[2]], 0.17, front ? 0xfffbc9 : 0xff411b, 1, 16)
    }
  }
  car.box(-0.04, 2.58, 0, 0.075, 0.24, 1.06, dark)
  car.box(0.006, 2.58, 0, 0.038, 0.12, 0.83, 0xffd261, 1)
  car.box(-0.05, 0.63, 0, 0.17, 0.15, 2.15, dark)

  // Roof vents and a hinged collector touching the power line.
  for (const x of [-1.54, -6.1]) {
    car.box(x, 3.29, 0, 1.34, 0.19, 1.51, trim)
    for (let i = -2; i <= 2; i++) {
      car.box(x + i * 0.23, 3.396, 0, 0.08, 0.06, 1.21, steel)
    }
  }
  car.box(-3.9, 3.28, 0, 1.57, 0.16, 1.36, dark)
  for (const side of [-0.39, 0.39]) {
    const a = [-3.9, 3.37, side]
    const b = [-3.9, 4.55, side]
    for (const x of [-5.16, -2.64]) {
      car.rod(a, [x, 3.98, side], 0.055, trim)
      car.rod(b, [x, 3.98, side], 0.048, brass)
    }
  }
  car.rod([-3.9, 4.55, -0.82], [-3.9, 4.55, 0.82], 0.074, dark)
  return car
}

function bridge(scene, z) {
  scene.box(0, -0.91, z, 60, 1.19, 4.9, 0x263356)
  scene.box(0, -0.33, z, 60, 0.18, 5.2, 0x657797)
  for (let x = -24; x < 24; x += 0.5) {
    scene.box(x, -0.185, z, 0.34, 0.12, 2.87, 0x263456)
  }
  for (const side of [-1, 1]) {
    scene.box(0, -0.07, z + side * 1.03, 60, 0.14, 0.19, 0xafc8e4)
    scene.box(0, -0.19, z + side * 2.35, 60, 0.18, 0.38, 0x475a84)
    scene.box(0, -0.1, z + side * 2.35, 60, 0.045, 0.09, 0xcaa8b3)
  }
  for (let x = -24; x <= 24; x += 4) {
    scene.box(x, -4.2, z, 1.14, 6, 2.97, 0x222743)
    scene.box(x, -1.71, z, 1.58, 0.59, 4.28, 0x344064)
    scene.box(x, -0.86, z + 2.48, 0.25, 1.27, 0.23, 0x607094)
    for (const dx of [0.9, 2]) {
      scene.box(x + dx, -0.83, z + 2.465, 0.68, 0.1, 0.08, 0x87dcee, 0.8)
    }
    scene.rod([x,-1.43,z+2.465], [x+2,-0.41,z+2.465], 0.08, 0x485780)
    scene.rod([x+2,-0.41,z+2.465], [x+4,-1.43,z+2.465], 0.08, 0x485780)
    scene.box(x, -0.05, z - 2.3, 0.33, 0.19, 0.35, ivory, 1)
  }
  scene.rod([-29,4.62,z], [29,4.62,z], 0.023, dark, 0, 4)

  // This strip ends exactly where the nose should stop.
  scene.box(0, 0.003, z, 44, 0.031, 0.27, dark)
  for (let x = -8; x < stopX; x++) {
    scene.box(x, 0.029, z, 0.05, 0.03, 0.49, 0xc4cced, 0.63)
  }
  for (const dx of [0, 0.25]) {
    scene.box(stopX + dx, 0.07, z, 0.115, 0.09, 4.72, ivory, 1)
  }
  for (const side of [-1, 1]) {
    scene.box(stopX + 0.12, 0.16, z + side * 2.31, 0.55, 0.59, 0.47, dark)
    scene.box(stopX + 0.12, 0.53, z + side * 2.31, 0.42, 0.17, 0.35, 0xffd263, 1)
  }
}

function city() {
  const scene = new Mesh()
  let seed = 95
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function tower(x, z, top, size) {
    const base = [0x193258, 0x332a53, 0x263560, 0x28324c][Math.floor(random() * 4)]
    const front = z + size / 2
    scene.box(x, top / 2 - 8, z, size, top + 16, size, base)
    scene.box(x, top + 0.07, z, size + 0.11, 0.22, size + 0.11, 0x42517a)
    scene.box(x - 0.12, top + 0.43, z, size * 0.66, 0.67, size * 0.69, base)
    if (x > -14 && x < 12 && random() < 0.42) {
      const colour = x > -3 ? 0x67dbea : 0xed5978
      scene.box(x, top - 0.25, front, size, 0.076, 0.13, colour, 0.85)
      scene.box(x+size/2, top - 0.25, z, 0.13, 0.076, size, colour, 0.85)
      scene.box(x-size/2+0.12, top-2.3, front, 0.061, 4.1, 0.13, colour, 0.75)
    }
    if (random() < 0.44) {
      scene.rod([x,top+0.61,z], [x,top+2.69,z], 0.052, steel)
      scene.box(x, top + 2.69, z, 0.17, 0.17, 0.17, 0xff5039, 1)
    }
    if (x < -7 && z > -17) {
      scene.box(x, top+0.93, z-0.3, 0.66, 0.67, 0.78, 0x606d93)
      scene.rod([x+0.7,top,z+0.5],[x+0.7,top+1.73,z+0.5],0.225,steel)
    }
    const hue = [0xdaa2ff,0xffb06e,0x6cc8eb][Math.floor(random() * 3)]
    for (let y = top - 0.68; y > Math.max(-10, top-10); y -= 0.91) {
      for (let i = -1; i <= 1; i++) {
        if (random() < 0.42) continue
        const u = i * size * 0.27
        const glow = 0.21 + 0.62 * random()
        scene.box(x + u, y, front, size * (x < -3 ? 0.135 : 0.18), x < -3 ? 0.55 : 0.26, 0.07, hue, glow)
        if (i < 1) scene.box(x+size/2, y, z+u, 0.065, 0.42, size*0.15, hue, glow*0.75)
      }
    }
  }
  for (let x = -42; x < 25; x += 4) {
    tower(x, -29, random() * 9, 3.85)
    tower(x+1.3, -21, random() * 7, 3.52)
    tower(x-0.68, -12, random() * 5 - 3.2, 3.68)
  }
  for (let x = -28; x < 22; x += 5) {
    tower(x, 0, -6 + random() * 2, 3.23)
    tower(x+2.1, 11.8, -7.5 + random() * 3, 4.32)
  }
  for (const z of [-lane, lane]) bridge(scene, z)

  // Lamp posts in the middle of the viaduct leave the platforms clear.
  for (const x of [-19, -13, -7, -1, 5, 11, 17]) {
    scene.box(x, -1.37, 0, 0.51, 0.46, 5.7, 0x485780)
    scene.rod([x,-1.37,0],[x,1.22,0],0.115,steel)
    scene.rod([x,1.21,0],[x,1.81,0],0.21,0xffc271,1)
    scene.rod([x,1.81,0],[x,1.89,0],0.26,dark)
  }
  return scene
}
