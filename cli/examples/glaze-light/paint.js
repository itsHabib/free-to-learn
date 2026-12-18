// Turn a curved profile around the upright axis. Save the nearest visible
// surface at each pixel so a lamp can move without rebuilding the vase.
const Pottery = (() => {
  const { sin, cos, PI, sqrt } = Math
  const scale = 1.5
  const width = 780
  const height = 1035
  const tilt = .13
  const rise = sin(tilt)
  const front = cos(tilt)
  const foot = 650
  const profile = [
    // Height above the table, radius in picture pixels.
    [0, 105], [4, 114], [12, 115], [17, 113], [22, 106], [30, 113],
    [48, 151], [84, 188], [143, 221], [210, 236], [258, 234],
    [310, 218], [370, 180], [434, 106], [469, 80], [514, 72],
    [559, 76], [572, 82], [575, 88], [583, 88], [586, 85]
  ]

  function slope(i) {
    const a = profile[Math.max(0, i - 1)]
    const b = profile[Math.min(profile.length - 1, i + 1)]
    return (b[1] - a[1]) / (b[0] - a[0])
  }

  // Cubic interpolation joins the shoulder, belly and foot smoothly.
  function radius(h) {
    const end = profile.findIndex(([y]) => y >= h)
    if (end <= 0) return end === 0 ? profile[0][1] : profile.at(-1)[1]
    const [a, r] = profile[end - 1]
    const [b, s] = profile[end]
    const t = (h - a) / (b - a)
    const blend = t * t * (3 - 2 * t)
    const bend = slope(end - 1) * (1 - t) - slope(end) * t
    return r + (s - r) * blend + t * (1 - t) * (b - a) * bend
  }

  function flute(h) {
    return .023 * Math.min(1, Math.max(0, (h - 32) / 58), Math.max(0, (498 - h) / 100))
  }

  function geometry() {
    const depth = new Float32Array(width * height).fill(-Infinity)
    const nx = new Float32Array(depth.length)
    const ny = new Float32Array(depth.length)
    const nz = new Float32Array(depth.length)
    const material = new Float32Array(depth.length)
    function store(index, z, xNormal, yNormal, zNormal, glaze) {
      if (depth[index] >= z) return
      depth[index] = z
      nx[index] = xNormal
      ny[index] = yNormal
      nz[index] = zNormal
      material[index] = glaze
    }
    // Reuse each groove's angle up the whole height of the pot.
    const circle = Array.from({ length: 2304 }, (_, i) => {
      const a = i * 2 * PI / 2304
      return { x: sin(a), z: cos(a), ridge: cos(28 * a), side: -28 * sin(28 * a) }
    })
    for (let h = 0; h <= 586; h += .4) {
      const r = radius(h)
      const dr = (radius(h + .2) - radius(h - .2)) / .4
      const strength = flute(h)
      const strengthSlope = (flute(h + .2) - flute(h - .2)) / .4
      const gold = h > 574 || (h > 532 && h < 537) || (h > 521 && h < 523) || (h > 10 && h < 15)
      for (const p of circle) {
        const relief = 1 + strength * p.ridge
        const radiusHere = r * relief
        const x = Math.floor(width / 2 + scale * p.x * radiusHere)
        const y = Math.floor(scale * (foot - h * front + p.z * radiusHere * rise))
        const z = h * rise + p.z * radiusHere * front

        // The surface tilts along the profile and across each of the grooves.
        const across = strength * p.side / relief
        const a = p.x - across * p.z
        const b = -(dr * relief + r * strengthSlope * p.ridge)
        const d = p.z + across * p.x
        const length = sqrt(a * a + b * b + d * d)
        const normalY = (b * front - d * rise) / length
        const normalZ = (d * front + b * rise) / length
        const normalX = a / length
        const glaze = gold ? -1 : .92 + .08 * p.ridge
        const index = y * width + x
        // Cover the subpixel gaps between successive samples.
        store(index, z, normalX, normalY, normalZ, glaze)
        store(index + 1, z, normalX, normalY, normalZ, glaze)
        store(index + width, z, normalX, normalY, normalZ, glaze)
        store(index + width + 1, z, normalX, normalY, normalZ, glaze)
      }
    }
    return { nx, ny, nz, material }
  }

  function noise() {
    const grain = new Float32Array(width * height)
    let seed = 912
    for (let i = 0; i < grain.length; i++) {
      seed = seed * 16807 % 2147483647
      const value = seed / 2147483647
      grain[i] = value < .005 ? -36 : (value - .5) * 14
    }
    return grain
  }

  function studio(c, lights) {
    const side = lights.key.x
    c.save()
    c.scale(scale, scale)
    const wall = c.createRadialGradient(600 + 450 * side, 260, 65, 600 + 450 * side, 260, 790)
    wall.addColorStop(0, "#443135")
    wall.addColorStop(.48, "#231e22")
    wall.addColorStop(1, "#0b1115")
    c.fillStyle = wall
    c.fillRect(0, 0, 1200, 750)
    const table = c.createLinearGradient(0, 562, 0, 750)
    table.addColorStop(0, "#15161a00")
    table.addColorStop(.32, "#2c2220")
    table.addColorStop(1, "#614537")
    c.fillStyle = table
    c.fillRect(0, 562, 1200, 188)
    // A low, bevelled stone plinth.
    const stone = c.createLinearGradient(600 + 350 * side, 580, 600 - 390 * side, 730)
    stone.addColorStop(0, "#bb9472")
    stone.addColorStop(.58, "#745341")
    stone.addColorStop(1, "#302625")
    function oval(y, fill) {
      c.beginPath()
      c.ellipse(600, y, 336, 55, 0, 0, 2 * PI)
      c.fillStyle = fill
      c.fill()
    }
    const bevel = c.createLinearGradient(264, 0, 936, 0)
    bevel.addColorStop(0, "#211c1d")
    bevel.addColorStop(.5 + side * .45, "#594031")
    bevel.addColorStop(1, "#1e1819")
    oval(717, bevel)
    c.fillStyle = bevel
    c.fillRect(264, 661, 672, 56)
    oval(662, "#79563f")
    oval(658, stone)
    c.save()
    c.clip()
    let seed = 47
    for (let i = 0; i < 4800; i++) {
      seed = seed * 16807 % 2147483647
      const x = seed % 680
      const y = (seed >> 10) % 120
      c.fillStyle = seed % 4 === 0 ? "#fff5cc24" : "#1c100b25"
      c.fillRect(260 + x, 600 + y, 1 + seed % 4, .8)
    }
    c.restore()
    c.translate(600 - 91 * side, 655)
    c.scale(1, .16)
    const shadow = c.createRadialGradient(0, 0, 65, 0, 0, 254)
    shadow.addColorStop(0, "#120f13")
    shadow.addColorStop(.55, "#180e13bf")
    shadow.addColorStop(1, "#1d101500")
    c.fillStyle = shadow
    c.fillRect(-265, -265, 530, 530)
    c.restore()
  }

  // The brightest glint is where a normal points halfway between lamp and eye.
  function highlight(normal, halfway) {
    const alignment = Studio.facing(normal, halfway)
    const tight = alignment ** 8
    return 34 * tight ** 2 + 120 * tight ** 18
  }

  function makeVase(canvas) {
    const canvasContext = canvas.getContext("2d")
    const object = document.createElement("canvas")
    object.width = width
    object.height = height
    const c = object.getContext("2d")
    const image = c.createImageData(width, height)
    const rgba = image.data
    const { nx, ny, nz, material } = geometry()
    const grain = noise()
    const halfway = lamp => Studio.unit(lamp.x, lamp.y, lamp.z + 1)

    function paint(lights) {
      const keyHalf = halfway(lights.key)
      const rimHalf = halfway(lights.rim)
      const normal = { x: 0, y: 0, z: 0 }
      const edge = [{ total: 0, count: 0 }, { total: 0, count: 0 }]
      for (let i = 0; i < material.length; i++) {
        if (material[i] === 0) continue
        normal.x = nx[i]
        normal.y = ny[i]
        normal.z = nz[i]
        const { main, edge: rim } = Studio.direct(normal, lights)
        const shine = highlight(normal, keyHalf)
        const back = lights.rimPower * highlight(normal, rimHalf)
        const noise = grain[i]
        const glaze = material[i]
        const j = i * 4
        if (glaze < 0) {
          const brass = .14 + main + rim + (shine + back) / 92
          rgba[j] = 244 * brass + noise
          rgba[j + 1] = 157 * brass + noise
          rgba[j + 2] = 65 * brass + shine + back + noise
        } else {
          const teal = glaze * (.052 + main)
          const warm = rim * glaze
          rgba[j] = 5 + teal * 34 + warm * 245 + shine + back + noise
          rgba[j + 1] = 6 + teal * 156 + warm * 180 + shine + back * .62 + noise
          rgba[j + 2] = 10 + teal * 139 + warm * 98 + shine + back * .31 + noise
        }
        rgba[j + 3] = 255

        const y = Math.floor(i / width) / scale
        const x = (i % width - width / 2) / scale
        if (y > 416 && y < 450 && Math.abs(x) > 227) {
          const patch = edge[x < 0 ? 0 : 1]
          patch.total += main + rim
          patch.count++
        }
      }
      c.putImageData(image, 0, 0)
      studio(canvasContext, lights)
      canvasContext.drawImage(object, (canvas.width - width) / 2, 0)
      canvasContext.beginPath()
      canvasContext.ellipse(canvas.width / 2, (foot - 586 * front) * scale, 80 * scale, 80 * rise * scale, 0, 0, 2 * PI)
      canvasContext.fillStyle = "#0d2021"
      canvasContext.fill()
      const readings = edge.map(patch => Math.round(100 * patch.total / patch.count))
      return { left: readings[0], right: readings[1] }
    }
    return { paint }
  }
  return { makeVase }
})()
