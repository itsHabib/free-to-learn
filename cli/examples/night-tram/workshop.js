// The comparison clock stops on frames both screens have drawn.
// Every 1/30 second we can inspect one slower update beside two faster ones.
;(() => {
  "use strict"
  const get = (id) => document.getElementById(id)
  const pond = get("pond")
  const screen = summerPond(pond, pond.querySelector("canvas"), get("aim"))
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  const maxStep = 15
  const start = 16
  const finish = 144
  const clock = get("clock")
  const play = get("play")
  const fmt = (x) => Number(x.toFixed(1)) + " px"
  let target = finish
  let step = maxStep
  let worked = false
  let example = true
  let flights
  let animation = null
  let previous = 0
  let fraction = 0
  let pace = 1

  function record(move, initial) {
    const frames = [initial.slice(0, 2)]
    function update(x, elapsed) {
      const next = move(x, target, elapsed)
      if (!Number.isFinite(next) || next < start || next > finish)
        throw new Error("Expected a position on the strip.")
      return next
    }
    for (let i = 0; i < maxStep; i++) {
      const [slow, fast] = frames[i]
      // Keep the fast screen’s intermediate drawing for live playback.
      const middle = update(fast, 1 / 60)
      frames[i].push(middle)
      frames.push([update(slow, 1 / 30), update(middle, 1 / 60)])
    }
    return frames
  }

  function loadFlight(origins) {
    const solution = record(followByTime, origins[1])
    let learner
    // Keep the lesson usable after an incomplete edit or a syntax error in job.js.
    if (!get("yours").disabled) {
      try {
        learner = record(followLight, origins[0])
      } catch {
        worked = true
        get("yours").disabled = true
        const notice = get("fault")
        notice.hidden = false
        notice.textContent =
          "Showing the worked version. Check followLight in job.js. It must return a number from 16 to 144. Save and reload to try again."
      }
    }
    flights = [learner || solution, solution]
  }

  function explain(slow, fast) {
    if (!step)
      return example
        ? "Both start at 16 px. Move the clock forward to compare their flights."
        : "The light just moved. Watch how much of each gap closes."
    if (worked && example && step === maxStep)
      return "Both reach 112 px. In 15 frames or 30, the gap halves twice in half a second."
    if (worked)
      return "One frame at 30 fps lasts as long as two at 60 fps. Both close the same share of the gap."
    if (Math.abs(slow - fast) > 0.05) {
      if ((slow - target) * (fast - target) < 0)
        return "The light is between the fireflies. Compare the worked version at this instant."
      const lag = Math.abs(slow - target) - Math.abs(fast - target)
      return (
        (lag > 0 ? "30" : "60") +
        " fps trails by " +
        fmt(Math.abs(lag)) +
        ". Switch to Worked version to compare."
      )
    }
    if (Math.abs(slow - flights[1][step][0]) > 0.05)
      return "The flights line up, but their speed differs from the worked version. Compare the positions."
    if (example && step === maxStep) {
      // A fixed return value can match the finish without matching the flight.
      const firstMiss = flights[0].findIndex(
        ([a, b], i) => Math.abs(a - flights[1][i][0]) > 0.05 || Math.abs(b - flights[1][i][1]) > 0.05
      )
      if (firstMiss > 0)
        return (
          "The finish matches. Rewind to " +
          (firstMiss / 30).toFixed(2) +
          " s to see where your flight differs."
        )
      return "Both reach 112 px. In two quarter seconds the gap halves twice, from 128 to 64 to 32 px."
    }
    return "The positions match at this instant. Try another point on the clock."
  }

  function paint() {
    const moving = animation !== null
    const [slow, shared, middle] = flights[Number(worked)][step]
    const halfStep = moving && fraction >= 0.5 && step < maxStep
    const fast = halfStep ? middle : shared
    const seconds = ((step + (halfStep ? 0.5 : 0)) / 30).toFixed(2)
    for (const [fps, x] of [
      [30, slow],
      [60, fast],
    ]) {
      get("pos" + fps).textContent = "x = " + fmt(x)
      get("gap" + fps).textContent = fmt(Math.abs(target - x)) + " left"
    }
    clock.value = step
    clock.setAttribute(
      "aria-valuetext",
      seconds + " seconds. 30 fps at " + fmt(slow) + ", 60 fps at " + fmt(fast)
    )
    get("stamp").textContent = seconds + " s"
    get("yours").setAttribute("aria-pressed", !worked)
    get("worked").setAttribute("aria-pressed", worked)
    pond.setAttribute("aria-valuenow", target)
    pond.setAttribute("aria-valuetext", fmt(target))
    if (reduced.matches) play.textContent = step === maxStep ? "To start" : "Step"
    else if (moving) play.textContent = "Pause"
    else if (step === maxStep) play.textContent = "Replay ½×"
    else play.textContent = step ? "Resume ½×" : "Play ½×"
    if (!moving) get("result").textContent = explain(slow, fast)
    screen.draw([slow, fast], target, (step + fraction) / 30, moving)
  }

  function pause() {
    if (animation !== null) cancelAnimationFrame(animation)
    if (fraction >= 0.5 && step < maxStep) step++
    animation = null
    fraction = 0
  }

  function advance(now) {
    if (animation === null) return
    fraction += (Math.max(0, now - previous) * pace * 30) / 1000
    previous = now
    const ticks = Math.floor(fraction)
    step = Math.min(maxStep, step + ticks)
    fraction -= ticks
    if (step === maxStep) pause()
  }

  function loop(now) {
    advance(now)
    if (animation !== null) animation = requestAnimationFrame(loop)
    paint()
  }

  function run(now, speed) {
    previous = now
    pace = speed
    if (animation === null) {
      get("result").textContent = speed === 1 ? "Following your light…" : "Replaying at half speed…"
      animation = requestAnimationFrame(loop)
    }
    paint()
  }

  // Keep both histories when the light turns around. The fractional tick
  // carries over so frequent pointer events cannot stall a simulated screen.
  function moveLight(x) {
    const next = Math.max(start, Math.min(finish, Math.round(x)))
    if (next === target) return
    const now = performance.now()
    advance(now)
    const origins = flights.map((track) => track[step])
    target = next
    example = false
    loadFlight(origins)
    step = reduced.matches ? maxStep : 0
    if (reduced.matches) paint()
    else run(now, 1)
  }

  function reset() {
    pause()
    example = true
    target = finish
    loadFlight([
      [start, start],
      [start, start],
    ])
    step = maxStep
    paint()
  }

  play.addEventListener("click", () => {
    if (animation !== null) pause()
    else if (reduced.matches) step = step === maxStep ? 0 : Math.min(step + 3, maxStep)
    else {
      if (step === maxStep) step = 0
      return run(performance.now(), 0.5)
    }
    paint()
  })
  get("reset").addEventListener("click", reset)
  for (const id of ["yours", "worked"])
    get(id).addEventListener("click", () => {
      pause()
      worked = id === "worked"
      paint()
    })
  clock.addEventListener("input", () => {
    pause()
    step = Number(clock.value)
    paint()
  })
  pond.addEventListener("keydown", (e) => {
    const jump = e.shiftKey ? 1 : 8
    const keys = {
      ArrowLeft: target - jump,
      ArrowDown: target - jump,
      ArrowRight: target + jump,
      ArrowUp: target + jump,
      Home: start,
      End: finish,
    }
    if (!Object.hasOwn(keys, e.key)) return
    e.preventDefault()
    moveLight(keys[e.key])
  })
  const steer = (e) => moveLight(screen.position(e.clientX - pond.getBoundingClientRect().left))
  pond.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return
    pond.setPointerCapture(e.pointerId)
    steer(e)
  })
  pond.addEventListener("pointermove", (e) => {
    if (pond.hasPointerCapture(e.pointerId)) steer(e)
  })
  reduced.addEventListener("change", () => {
    pause()
    paint()
  })
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pause()
      paint()
    }
  })
  reset()
  new ResizeObserver(() => paint()).observe(pond)
})()

// A low camera looks across the pond along +z. The two crossing paths are
// measured in game pixels, so the scale is the same at both depths.
function summerPond(host, canvas, mark) {
  const tau = Math.PI * 2
  const eye = 4
  const output = canvas.getContext("2d")
  const still = document.createElement("canvas")
  let pen, width, height, dpi, horizon, focal, left, right, seed
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const between = (a, b) => a + random() * (b - a)
  function project(x, y, z) {
    const scale = focal / z
    return [width / 2 + x * scale, horizon + (eye - y) * scale, scale]
  }
  const groundZ = (y) => (eye * focal) / (y - horizon)
  const worldX = (x, z) => ((x - width / 2) * z) / focal
  const display = (x) => left + ((x - 16) * (right - left)) / 128
  const position = (px) => 16 + ((px - left) * 128) / (right - left)

  function path(pts) {
    pen.beginPath()
    for (const [x, y] of pts) pen.lineTo(x, y)
  }
  function poly(points, color) {
    path(points)
    pen.closePath()
    pen.fillStyle = color
    pen.fill()
  }
  function line(points, color, weight = 1) {
    path(points)
    pen.strokeStyle = color
    pen.lineWidth = weight
    pen.stroke()
  }
  function oval(x, y, rx, ry, color, tilt = 0) {
    pen.beginPath()
    pen.ellipse(x, y, rx, ry, tilt, 0, tau)
    pen.fillStyle = color
    pen.fill()
  }
  function stops(gradient, pairs) {
    for (const [at, color] of pairs) gradient.addColorStop(at, color)
    return gradient
  }
  function disc(x, y, r, colors) {
    return stops(pen.createRadialGradient(x, y, 0, x, y, r), colors)
  }
  function halo(x, y, r, color) {
    oval(
      x,
      y,
      r,
      r,
      disc(x, y, r, [
        [0, color],
        [1, color.slice(0, 7) + "00"],
      ])
    )
  }
  function sparkle(x, y, r, light) {
    poly(
      [
        [x, y - r],
        [x + 0.16 * r, y - 0.17 * r],
        [x + 0.77 * r, y],
        [x + 0.16 * r, y + 0.17 * r],
        [x, y + r],
        [x - 0.16 * r, y + 0.17 * r],
        [x - 0.77 * r, y],
        [x - 0.16 * r, y - 0.17 * r],
      ],
      light
    )
  }
  function sky(moonX) {
    const gradient = stops(pen.createLinearGradient(0, 0, 0, height * 0.31), [
      [0, "#16173e"],
      [0.42, "#3c469a"],
      [0.73, "#a37ab6"],
      [1, "#ffab8e"],
    ])
    pen.fillStyle = gradient
    pen.fillRect(0, 0, width, height)
    for (let i = 0; i < width * 0.1; i++) {
      const x = random() * width,
        y = random() * height * 0.2
      if (i % 15 === 0) sparkle(x, y, between(2, 4.5), "#fff6d4")
      else oval(x, y, between(0.25, 1), 0.8, "#d5e3ffa8")
    }
    const r = Math.min(height * 0.073, width * 0.057),
      y = height * 0.12
    halo(moonX, y, r * 3.1, "#ffdd9669")
    halo(moonX, y, r * 1.4, "#ffe589b0")
    oval(
      moonX,
      y,
      r,
      r,
      disc(moonX - r * 0.24, y - r * 0.18, r * 1.24, [
        [0, "#ffffdd"],
        [1, "#ffda83"],
      ])
    )
    for (let i = 0; i < 8; i++) {
      const t = between(-0.8, 1.4),
        d = between(0.46, 0.83) * r
      oval(
        moonX + d * Math.cos(t),
        y + d * Math.sin(t),
        r * between(0.035, 0.14),
        r * 0.067,
        "#e8b57455",
        t
      )
    }
    for (let i = 0; i < 14; i++) {
      const x = between(0, width),
        y = between(0.12, 0.235) * height
      const w = between(0.03, 0.16) * width
      poly(
        [
          [x - w * 0.56, y],
          [x - w * 0.17, y - 2],
          [x - w * 0.03, y - 4],
          [x + w * 0.24, y - 2],
          [x + w * 0.6, y],
        ],
        "#efb4cb48"
      )
    }
    for (let layer = 0; layer < 3; layer++) {
      const z = 165 - layer * 45
      const ridge = [[0, height * 0.34]]
      for (let i = -2; i <= 80; i++) {
        const x = (i * width) / 77,
          phase = i / 6 + layer * 4
        const y = 4.8 + 2.7 * Math.sin(phase) + 1.4 * Math.cos(phase * 1.7) + between(0, 0.8)
        ridge.push(project(worldX(x, z), y * (1 - layer * 0.24), z))
      }
      ridge.push([width, height * 0.34])
      poly(ridge, ["#6563a1", "#434775", "#25365b"][layer])
    }
    for (let i = 0; i < width * 0.22; i++) {
      const x = random() * width,
        z = between(70, 82)
      const b = worldX(x, z),
        h = between(0.9, 3.8)
      const hue = i % 2 ? "#1a2b50" : "#202f56"
      for (let j = 0; j < 3; j++) {
        const w = h * (0.24 - j * 0.05)
        poly(
          [
            project(b - w, h * 0.2 * j, z),
            project(b, h * (0.62 + 0.19 * j), z),
            project(b + w, h * 0.2 * j, z),
          ],
          hue
        )
      }
    }
  }

  function lake(moonX, houseX) {
    const edge = horizon + (focal * eye) / 67
    pen.fillStyle = stops(pen.createLinearGradient(0, edge, 0, height), [
      [0, "#755591"],
      [0.18, "#37457d"],
      [0.55, "#152f57"],
      [1, "#0a243a"],
    ])
    pen.fillRect(0, edge, width, height - edge)
    // Facets grow toward the camera. A broken column of moonlight gives
    // the far and near banks a shared reference for distance.
    for (const x of [moonX, houseX]) {
      pen.save()
      pen.translate(x, edge)
      pen.scale(0.36, 1)
      halo(0, 0, height * 0.36, x === moonX ? "#ffce9268" : "#ff997663")
      pen.restore()
    }
    const count = Math.ceil((width * 67) / (2 * focal)) + 1
    let back
    for (let z = 67; z >= 6; z *= 0.936) {
      const row = []
      for (let j = -count; j <= count; j++) {
        const x = j + between(-0.35, 0.35)
        const wave = 0.034 * Math.sin(x * 0.78 + z * 3) + between(-0.012, 0.012)
        row.push(project(x, wave, z))
      }
      if (back)
        for (let j = 1; j < row.length; j++) {
          if (row[j][0] < 0 || row[j - 1][0] > width) continue
          const tint = random() > 0.5 ? "#67bfd216" : "#0b072c14"
          poly([back[j - 1], back[j], row[j - 1]], tint)
          poly([back[j], row[j], row[j - 1]], random() > 0.5 ? "#98caef0d" : "#19114113")
        }
      back = row
    }
    for (let i = 0; i < width * 0.12; i++) {
      const x = random() * width,
        d = between(4, height * 0.043)
      poly(
        [
          [x - d * 0.35, edge],
          [x + d * 0.35, edge],
          [x, edge + d],
        ],
        "#2529564a"
      )
    }
    for (let i = 0; i < width * 0.5; i++) {
      const depth = random() ** 1.45
      const y = edge + depth * (height - edge)
      const x = random() * width
      const len = between(1, 13) * (1 + depth * 2)
      line(
        [
          [x, y],
          [x + len, y],
        ],
        i % 3 ? "#8bdade24" : "#9eb3f740",
        between(0.45, 1.35)
      )
    }
    for (const [cx, warm] of [
      [moonX, false],
      [houseX, true],
    ]) {
      for (let i = 0; i < 105; i++) {
        const t = random() ** 1.8
        const y = edge + t * height * (warm ? 0.27 : 0.58)
        const x = cx + between(-1, 1) * height * (0.05 + t * 0.15) * random()
        const length = between(1, 12) * (t + 0.37)
        pen.globalAlpha = (1 - t) * between(0.15, 0.8)
        line(
          [
            [x - length, y],
            [x + length, y],
          ],
          warm ? "#ffb772" : "#ffebc4",
          between(0.6, 2.2)
        )
      }
    }
    pen.globalAlpha = 1
  }

  function cabin(cx) {
    const z = 66
    const centre = worldX(cx, z)
    const local = (x, y, d) => project(centre + 0.94 * x - 0.342 * d, y, z + 0.342 * x + 0.94 * d)
    const face = (points, fill) =>
      poly(
        points.map((p) => local(...p)),
        fill
      )
    const base = local(0, 0, 0)
    oval(cx, base[1], base[2] * 7.3, base[2] * 0.56, "#191b3c")
    for (let i = 0; i < 8; i++) {
      const d = -1 - i * 1.6
      face(
        [
          [-2, 0, d],
          [1, 0, d],
          [1, 0, d - 0.9],
          [-2, 0, d - 0.9],
        ],
        "#2b2443"
      )
      if (i % 2 === 0)
        for (const x of [-2, 1]) line([local(x, 0.35, d), local(x, -0.55, d)], "#101e35", 2)
    }
    // A gabled boathouse, its near wall, side wall and two roof planes.
    face(
      [
        [-3, 0.1, 0],
        [-3, 2.7, 0],
        [-3, 2.7, 4],
        [-3, 0.1, 4],
      ],
      "#372845"
    )
    for (const d of [0.8, 2.5]) {
      face(
        [
          [-3, 0.92, d],
          [-3, 0.92, d + 0.9],
          [-3, 1.92, d + 0.9],
          [-3, 1.92, d],
        ],
        "#ffb350"
      )
    }
    face(
      [
        [3, 0.1, 0],
        [3, 2.8, 0],
        [3, 2.8, 4],
        [3, 0.1, 4],
      ],
      "#262039"
    )
    face(
      [
        [-3, 0.1, 0],
        [3, 0.1, 0],
        [3, 2.7, 0],
        [0, 5.15, 0],
        [-3, 2.7, 0],
      ],
      "#63324b"
    )
    face(
      [
        [1.9, 3, 2],
        [2.6, 3, 2],
        [2.6, 5.9, 2],
        [1.9, 5.9, 2],
      ],
      "#201d3a"
    )
    for (let i = 0; i < 6; i++) {
      const [sx, sy] = local(2.3 + i * 0.33, 6.24 + i * 0.45, 2)
      oval(sx, sy, base[2] * (0.19 + i * 0.055), base[2] * (0.2 + i * 0.045), "#eaabce2b")
    }
    face(
      [
        [-3.7, 2.48, -0.6],
        [0, 5.6, -0.6],
        [0, 5.6, 4.5],
        [-3.7, 2.48, 4.5],
      ],
      "#39315a"
    )
    face(
      [
        [0, 5.6, -0.6],
        [3.7, 2.48, -0.6],
        [3.7, 2.48, 4.5],
        [0, 5.6, 4.5],
      ],
      "#171c36"
    )
    for (const d of [0, 1.1, 2.2, 3.3, 4.4])
      line([local(-3.6, 2.57, d), local(0, 5.6, d)], "#6e4762", 1.2)
    line([local(-3.7, 2.48, -0.6), local(0, 5.6, -0.6), local(3.7, 2.48, -0.6)], "#e18f75", 2.2)
    for (const x of [-2.18, 0, 2.18]) {
      face(
        [
          [x - 0.58, 0.5, 0],
          [x + 0.58, 0.5, 0],
          [x + 0.58, 2.15, 0],
          [x - 0.58, 2.15, 0],
        ],
        "#ffc272"
      )
      const w = local(x, 1.4, 0)
      halo(w[0], w[1], base[2] * 1.8, "#ff933db0")
      line([local(x, 0.49, 0), local(x, 2.16, 0)], "#502746", 1.1)
      line([local(x - 0.58, 1.38, 0), local(x + 0.58, 1.38, 0)], "#502746", 1)
    }
    const [x, y, k] = local(0, 3.45, 0)
    oval(x, y, 0.36 * k, 0.36 * k, "#ffde95")
    line([local(-10, 0, 2), local(-10, 3.5, 2)], "#28223d", 2)
    const lights = []
    for (let i = 0; i <= 7; i++) {
      const t = i / 7
      lights.push(local(-10 + t * 6.8, 3.5 - t * 0.9 - Math.sin(Math.PI * t) * 0.92, 2 * (1 - t)))
    }
    line(lights, "#312447", 1.2)
    for (const [x, y] of lights) {
      halo(x, y, 7, "#ffb43baf")
      oval(x, y, 1.35, 1.65, "#ffe5a0")
    }
  }

  function lily(cx, cy, radius, flower) {
    const z = groundZ(cy)
    const x = worldX(cx, z),
      r = (radius * z) / focal
    const edge = (a, scale = 1, h = 0) =>
      project(x + r * scale * Math.cos(a), r * h, z + r * scale * Math.sin(a))
    oval(cx, cy + 4, radius, radius * 0.39, "#071a30b0")
    const rim = [[cx, cy]]
    for (let i = 0; i <= 18; i++) rim.push(edge(0.52 + i * 0.32))
    poly(rim, "#185759")
    line(rim.slice(2, 8), "#40a08e", 1.4)
    for (let i = 1; i < 7; i++) line([[cx, cy], edge(i * 0.95, 0.84)], "#287873", 1)
    if (!flower) return
    for (let i = 0; i < 11; i++) {
      const t = (i * tau) / 11
      const high = between(0.34, 0.63)
      poly(
        [
          edge(t, 0.07, 0.03),
          edge(t + 0.38, 0.46, 0.16),
          edge(t, 0.67, high),
          edge(t - 0.38, 0.44, 0.19),
        ],
        ["#e485a5", "#ff9f9e", "#f9c8c0"][i % 3]
      )
    }
    oval(cx, cy - 0.19 * radius, 0.23 * radius, 0.14 * radius, "#ffe584")
    halo(cx, cy - 0.25 * radius, radius * 0.8, "#ff9a7a5e")
  }

  function fronds() {
    // Blades curve up from the near bank. The foreground grows toward the
    // viewer and stays below the two measurement strips.
    for (const side of [0, 1]) {
      const sign = side ? -1 : 1
      for (let j = 0; j < 36; j++) {
        const t = random()
        const root = width * side + sign * t * t * width * 0.4
        const len = height * between(0.055, 0.27) * (1 - t * 0.75)
        const wide = between(4, 14)
        const bend = sign * between(-0.25, 1.06) * len
        const base = height + 5
        const tip = [root + bend, base - len]
        pen.beginPath()
        pen.moveTo(root - wide, base)
        pen.quadraticCurveTo(root - wide, base - len * 0.64, ...tip)
        pen.quadraticCurveTo(root + wide, base - len * 0.52, root + wide, base)
        pen.fillStyle = ["#0b2033", "#143548", "#0b2a39", "#12444a"][j % 4]
        pen.fill()
        pen.beginPath()
        pen.moveTo(root, base)
        pen.quadraticCurveTo(root, base - len * 0.58, ...tip)
        pen.strokeStyle = "#4a9e846d"
        pen.lineWidth = 1
        pen.stroke()
      }
      for (let i = 0; i < 3; i++) {
        const x = width * side + sign * between(7, 28)
        const y = height * between(0.78, 0.92)
        const sway = between(-0.18, 0.18)
        line(
          [
            [x - (height - y) * sway, height],
            [x, y],
          ],
          "#0b2333",
          3
        )
        oval(x, y, 4.7, 17, "#211b34", sway)
        oval(x - 1, y - 5, 2.2, 9, "#814859", sway)
      }
      for (let j = 0; j < 6; j++) {
        const root = width * side + sign * between(-0.03, 0.145) * width
        const tail = height * between(0.035, 0.18)
        const point = (t) => [root + sign * (0.12 * t * tail + Math.sin(t * 3) * 4), t * tail]
        line([point(0), point(0.4), point(1)], "#101d37", 1.7)
        for (let i = 0; i < 7; i++) {
          const [x, y] = point(0.12 + i * 0.124)
          const a = i % 2 ? 1 : -1
          oval(x + 6 * a, y, 8, 3, j % 2 ? "#142b47" : "#0c1f37", a * 0.58)
        }
      }
    }
  }

  function landscape() {
    const moonX = width * 0.29,
      houseX = width * 0.74
    seed = 391
    sky(moonX)
    lake(moonX, houseX)
    cabin(houseX)
    const size = Math.min(1, width / 780)
    for (const [x, y, r, bloom] of [
      [0.32, 0.59, 13, false],
      [0.77, 0.63, 15, false],
      [0.79, 0.64, 9, false],
      [0.29, 0.89, 26, true],
      [0.23, 0.91, 27, false],
      [0.72, 0.94, 29, false],
      [0.78, 0.91, 34, true],
      [0.88, 0.94, 28, false],
      [0.51, 0.97, 36, false],
      [0.53, 0.93, 22, true],
    ])
      lily(width * x, height * y, r * (0.47 + size * 0.53), bloom)
    for (let i = 0; i < width * 0.021; i++) {
      const x = random() * width,
        y = between(0.27, 0.94) * height
      halo(x, y, between(3, 10), "#ffcf616a")
      oval(x, y, 1, 1, "#ffe398")
    }
    fronds()
    for (const y of [0.48, 0.76]) {
      pen.save()
      pen.translate(0, height * y)
      pen.scale(1, (height * 0.22) / left)
      oval(
        0,
        0,
        left * 1.23,
        left * 1.23,
        disc(0, 0, left * 1.23, [
          [0, "#081126f5"],
          [0.59, "#071026da"],
          [1, "#08112600"],
        ])
      )
      pen.restore()
    }
  }

  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    if (width === w && height === h && scale === dpi) return
    width = w
    height = h
    dpi = scale
    horizon = height * 0.213
    focal = height * 1.42
    // Leave the readouts clear of the nearest glow even on a tablet.
    left = Math.max(124, Math.min(174, width * 0.204), width * 0.184)
    right = width - Math.max(39, width * 0.066)
    canvas.width = still.width = Math.round(width * dpi)
    canvas.height = still.height = Math.round(height * dpi)
    pen = still.getContext("2d")
    pen.scale(dpi, dpi)
    landscape()
    pen = output
    pen.scale(dpi, dpi)
    pen.lineCap = "round"
  }

  function trail(y, x, aim, color, r) {
    const a = display(x)
    const finish = display(aim)
    const from = Math.min(a, finish),
      to = Math.max(a, finish)
    const x0 = left - 7,
      x1 = right + 7
    line(
      [
        [x0, y],
        [x1, y],
      ],
      "#08173282",
      r * 0.89
    )
    line(
      [
        [x0, y],
        [x1, y],
      ],
      "#c8d9eb4d",
      1
    )
    for (let n = 16; n <= 144; n += 16) {
      const xi = display(n)
      line(
        [
          [xi, y - 3],
          [xi, y + 3],
        ],
        "#b3d9fa99",
        1.4
      )
    }
    pen.setLineDash([3, 6])
    line(
      [
        [from, y],
        [to, y],
      ],
      color,
      2.3
    )
    pen.setLineDash([])
    const ring = Math.max(7, r * 0.39)
    pen.beginPath()
    pen.arc(finish, y, ring, 0, tau)
    pen.strokeStyle = "#ffe09e"
    pen.lineWidth = 2
    pen.stroke()
    sparkle(finish, y, ring * 0.64, "#fff3ae")
  }

  function insect(cx, cy, r, dir, time, near, moving) {
    const z = groundZ(cy + r * 1.3)
    const scale = (r * z) / focal
    const centre = worldX(cx, z)
    const wingBeat = Math.sin(time * tau * 8 + (near ? -0.16 : 0.06))
    const rise = moving ? Math.sin(time * tau * 2.8 + (near ? 0.5 : 0)) * 0.14 : 0
    // A local body frame. Legs, wings and abdomen turn in depth, while
    // the body centre projects to the exact pixel used by the position label.
    const point = (u, v, d = 0) => {
      const depth = z + scale * (d * 0.91 - u * 0.4)
      return project(centre + dir * scale * (u * 0.91 + d * 0.4), scale * (1.3 + rise + v), depth)
    }
    const glow = near ? "#5cffcd" : "#ffcb45"
    const edge = near ? "#0e9a91" : "#e9692d"
    const light = near ? "#ddfff3" : "#ffffb0"
    const [bx, by, k] = point(-0.68, -0.05)
    const radius = scale * k
    const base = project(centre, 0, z)
    pen.save()
    pen.translate(bx, base[1])
    pen.scale(1, 0.3)
    halo(0, 0, r * 2.05, glow + "84")
    pen.restore()
    for (let i = 0; i < 3; i++) {
      const length = r * (0.85 - i * 0.23)
      const y = base[1] + r * 0.15 * i
      line(
        [
          [bx - length, y],
          [bx + length, y],
        ],
        glow + "95",
        1.6
      )
    }
    if (moving) {
      const phase = (time * 3) % 1
      pen.beginPath()
      pen.ellipse(bx, base[1], r * (0.65 + phase), r * (0.14 + 0.26 * phase), 0, 0, tau)
      pen.strokeStyle = glow
      pen.globalAlpha = (1 - phase) * 0.6
      pen.lineWidth = 1.3
      pen.stroke()
      pen.globalAlpha = 1
    }
    halo(bx, by, radius * 2.7, glow + "99")
    halo(bx, by, radius * 1.65, glow + "d2")
    for (let j = 1; j <= 4; j++) {
      const tail = bx - dir * r * (1.08 + 0.37 * j)
      if (tail > left - 26)
        sparkle(tail, by + r * (0.32 * Math.sin(j * 2.1 + time * 9)), r * (0.16 - 0.026 * j), light)
    }

    // The translucent wings pivot at the thorax.
    for (const side of [1, -1]) {
      const angle = (side > 0 ? 1.08 : 0.85) + 0.36 * wingBeat * side
      const high = Math.sin(angle),
        depth = Math.cos(angle) * side
      const wing = (u, t) => point(u - (side < 0 ? 0.46 * t : 0), 0.39 + high * t, depth * t)
      const base = wing(0, 0),
        tip = wing(-0.48, 1.58)
      pen.beginPath()
      pen.moveTo(base[0], base[1])
      const curve = (a, b, c) => pen.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1])
      curve(wing(0.27, 0.91), wing(0.17, 1.72), tip)
      curve(wing(-1.31, 1.42), wing(-1.04, 0.65), base)
      pen.fillStyle = side > 0 ? "#93dbf1d1" : "#ceeffff0"
      pen.fill()
      pen.strokeStyle = "#eefcffca"
      pen.lineWidth = 1.4
      pen.stroke()
      line([base, wing(-0.41, 0.76), tip], "#4875ad80", 1)
      line([wing(-0.41, 0.76), wing(-0.88, 1.01)], "#577cac66", 0.8)
    }
    oval(
      bx,
      by,
      radius * 0.93,
      radius * 0.78,
      disc(bx - dir * r * 0.2, by - r * 0.18, r * 1.23, [
        [0, "#ffffff"],
        [0.42, light],
        [0.69, glow],
        [1, edge],
      ]),
      dir * -0.18
    )
    // Curled legs, a segmented abdomen and highlights on the domed head.
    for (const a of [-0.16, 0.19, 0.53]) {
      line([point(a, -0.4), point(a - 0.1, -0.79), point(a - 0.23, -0.81)], "#1a1936", r * 0.088)
    }
    pen.beginPath()
    pen.ellipse(bx + dir * r * 0.6, by, r * 0.35, r * 0.68, 0, Math.PI * 0.47, Math.PI * 1.56, dir < 0)
    pen.strokeStyle = edge
    pen.lineWidth = r * 0.13
    pen.stroke()
    oval(bx - dir * r * 0.39, by - r * 0.32, r * 0.22, r * 0.065, "#ffffffc7", dir * -0.49)
    const [hx, hy, hk] = point(0.43, 0.03)
    const size = scale * hk
    for (const n of [-1, 1]) {
      const [tx, ty] = point(0.64 + n * 0.44, 1.03 + n * 0.07)
      line(
        [
          [hx + n * r * 0.25, hy - r * 0.48],
          [hx + n * r * 0.33, ty + r * 0.19],
          [tx, ty],
        ],
        "#191734",
        r * 0.105
      )
      oval(tx, ty, r * 0.115, r * 0.115, light)
    }
    oval(
      hx,
      hy,
      size * 0.76,
      size * 0.78,
      disc(hx - r * 0.12, hy - r * 0.43, r * 1.34, [
        [0, "#69528c"],
        [0.45, "#352651"],
        [1, "#14142f"],
      ])
    )
    pen.beginPath()
    pen.arc(hx, hy, size * 0.72, -2.75, -1.78)
    pen.strokeStyle = "#e8ccff61"
    pen.lineWidth = size * 0.07
    pen.stroke()
    for (const n of [-1, 1]) {
      const x = hx + dir * size * (0.1 + 0.29 * n),
        y = hy - size * 0.09
      oval(x, y, 0.2 * size, 0.26 * size, "#fff4db")
      oval(x + dir * size * 0.046, y, 0.119 * size, 0.18 * size, "#11142c")
      oval(x + dir * size * 0.066, y - size * 0.091, 0.055 * size, 0.064 * size, "white")
      oval(hx + dir * size * (0.07 + n * 0.48), hy + 0.22 * size, size * 0.112, size * 0.055, "#ff95a5")
    }
    pen.beginPath()
    pen.arc(hx + dir * r * 0.11, hy + size * 0.172, size * 0.17, 0.18 * Math.PI, 0.82 * Math.PI)
    pen.strokeStyle = "#ffd994"
    pen.lineWidth = Math.max(1.25, r * 0.06)
    pen.stroke()
  }

  function draw(pair, target, time, moving) {
    if (!host.clientWidth || !host.clientHeight) return
    resize()
    const targetX = display(target)
    mark.style.left = targetX + "px"
    mark.textContent = target + " px"
    pen.drawImage(still, 0, 0, width, height)
    pen.setLineDash([4, 6])
    line(
      [
        [targetX, height * 0.31],
        [targetX, height * 0.81],
      ],
      "#ffe3a8b5",
      2
    )
    pen.setLineDash([])
    pair.forEach((x, index) => {
      const y = height * (index ? 0.76 : 0.48)
      const r = Math.min(32, 10 + width * 0.022) * (index ? 1 : 0.91)
      trail(y, x, target, index ? "#8ffad9" : "#ffe294", r)
      insect(display(x), y, r, x <= target ? 1 : -1, time, index, moving)
    })
  }
  return { draw, position }
}
