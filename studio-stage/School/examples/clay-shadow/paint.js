const ClayCourt = (() => {
  const { sin, cos, sqrt, PI } = Math
  const scale = 1.5
  const pixelsPerCm = 55
  const x = 419
  const lineY = 612
  const radius = Court.radius * pixelsPerCm
  function randomSource(seed) {
    return () => {
      seed = seed * 16807 % 2147483647
      return seed / 2147483647
    }
  }

  function surface() {
    const canvas = document.createElement("canvas")
    canvas.width = 1800
    canvas.height = 1125
    const c = canvas.getContext("2d")
    c.scale(scale, scale)
    const random = randomSource(41)
    const clay = c.createLinearGradient(300, 0, 640, 780)
    clay.addColorStop(0, "#a64023")
    clay.addColorStop(.47, "#db5e32")
    clay.addColorStop(1, "#c34121")
    c.fillStyle = clay
    c.fillRect(0, 0, 1200, 750)
    c.fillStyle = "#ffe9ce"
    c.fillRect(0, lineY - 33, 1200, 66)
    c.beginPath()
    c.moveTo(825, 0)
    c.lineTo(918, 0)
    c.lineTo(151, 579)
    c.lineTo(58, 579)
    c.fill()
    // Rake marks, small grains and worn white paint.
    for (let i = 0; i < 6800; i++) {
      const cx = 1300 * random() - 90
      const cy = 750 * random()
      c.fillStyle = random() < .5 ? "#ffe4a311" : "#73201214"
      c.beginPath()
      c.ellipse(cx, cy, 10 + random() * 57, .24 + random() * 1.2, -.025, 0, 2 * PI)
      c.fill()
    }
    for (let i = 0; i < 23000; i++) {
      const cx = 1200 * random()
      const cy = random() * 750
      const size = .6 + random() * 3
      c.fillStyle = "#69211450"
      c.fillRect(cx + size / 2, cy + .65, size * 1.4, size / 2)
      c.fillStyle = random() > .5 ? "#ffaf7454" : "#a436235c"
      c.fillRect(cx, cy, size, size / 2)
    }
    const image = c.getImageData(0, 0, canvas.width, canvas.height)
    const rgba = image.data
    for (let i = 0; i < rgba.length; i += 4) {
      const grit = (random() + random() - 1) * 32
      for (let j = 0; j < 3; j++) rgba[i + j] += grit
    }
    c.putImageData(image, 0, 0)
    return canvas
  }

  // Trace a curved groove across the spherical surface. Rotate its axis
  // slightly so the two arcs run at an angle across the visible hemisphere.
  function seam(u, v, w) {
    const a = .8 * u + .6 * v
    const b = -.6 * u + .8 * v
    const curve = w + .27 * b - 3.25 * (a * a - b * b)
    const da = -6.5 * a
    const db = .27 + 6.5 * b
    const radial = da * a + db * b + w
    // Divide by the slope along the sphere to keep the groove width even.
    const slope = sqrt(Math.max(.001, da * da + db * db + 1 - radial * radial))
    return Math.abs(curve) / slope
  }

  function tennisBall(sun) {
    const ball = document.createElement("canvas")
    const centre = Math.ceil((radius + 8) * scale)
    ball.width = ball.height = centre * 2
    const r = radius * scale
    const c = ball.getContext("2d")
    const image = c.createImageData(ball.width, ball.height)
    const rgba = image.data
    const random = randomSource(781)
    for (let i = 0; i < rgba.length; i += 4) {
      const u = ((i / 4) % ball.width - centre) / r
      const v = (centre - Math.floor(i / 4 / ball.width)) / r
      const squared = u * u + v * v
      if (squared > 1) continue
      const w = sqrt(1 - squared)
      const distance = seam(u, v, w) + (random() - .5) * .012
      const facing = u * sun.x + v * sun.y + w * sun.z
      const direct = (facing + sqrt(facing * facing + .017)) / 2
      const glow = (1 - w) ** 3 * .32
      const light = .20 + .87 * direct ** .76 + glow
      const grain = (random() + random() - 1) * 40
      const bounce = Math.max(0, -v) * 49
      const white = distance < .053
      const groove = distance >= .053 && distance < .073 ? .71 : 1
      rgba[i] = ((white ? 249 : 222) * light + grain + bounce) * groove
      rgba[i + 1] = ((white ? 246 : 249) * light + grain + 16) * groove
      rgba[i + 2] = ((white ? 214 : 45) * light + grain + 4) * groove
      rgba[i + 3] = 255
    }
    c.putImageData(image, 0, 0)
    // Fibres pick up light around the silhouette and break up the hard edge.
    c.translate(centre, centre)
    c.lineWidth = .95
    for (let i = 0; i < 6200; i++) {
      const angle = random() * 2 * PI
      const u = cos(angle)
      const v = sin(angle)
      const facing = -v * sun.y + u * sun.x
      const size = random() * 7
      const slant = random() * 12 - 6
      c.strokeStyle = facing > 0 ? "#fbff9b80" : "#afb4526b"
      c.beginPath()
      c.moveTo(u * (r - 2), v * (r - 2))
      c.lineTo(u * (r + size) - v * slant, v * (r + size) + u * slant)
      c.stroke()
    }
    return ball
  }

  function castShadow(c, pose) {
    c.save()
    c.translate(x, lineY - pose.shadowY * pixelsPerCm)
    c.scale(pixelsPerCm, pixelsPerCm)
    const softness = pose.softness
    c.save()
    c.translate(pose.shadowX, 0)
    c.scale(pose.halfWidth, pose.halfDepth)
    const blur = softness / Court.radius
    const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 1 + blur)
    shadow.addColorStop(0, "#442034ce")
    shadow.addColorStop((1 - blur) / (1 + blur), "#482137be")
    shadow.addColorStop(1, "#48213700")
    c.globalCompositeOperation = "multiply"
    c.fillStyle = shadow
    c.fillRect(-1.5, -1.5, 3, 3)
    c.restore()

    // This small pool of ambient shade fades as the ball leaves the surface.
    c.scale(1, .44)
    const contact = c.createRadialGradient(0, 0, .08, 0, 0, 2.3)
    contact.addColorStop(0, "#140f0bde")
    contact.addColorStop(1, "#140f0b00")
    c.globalAlpha = Math.exp(-12 * (softness - .07))
    c.fillStyle = contact
    c.fillRect(-3, -3, 6, 6)
    c.restore()
  }

  function drawScene(canvas) {
    const c = canvas.getContext("2d")
    const court = surface()
    let ball
    let lastSun
    return view => {
      if (lastSun !== view.sun.x) {
        ball = tennisBall(view.sun)
        lastSun = view.sun.x
      }
      c.drawImage(court, 0, 0)
      c.save()
      c.scale(scale, scale)
      castShadow(c, view)
      c.restore()
      const centreY = lineY - pixelsPerCm * view.ballY
      c.drawImage(ball, x * scale - ball.width / 2, centreY * scale - ball.height / 2)
    }
  }
  return { drawScene }
})()
