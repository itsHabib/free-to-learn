// The hull is a stack of elliptical cross-sections. All paint and trim use
// the same vertices for the camera fit and the final picture.
const Airship = (() => {
  const { sin, cos, PI } = Math
  const gold = "#ffc359"
  const iron = "#213743"
  const rust = "#923726"
  const cream = "#ffeab1"

  function point(x, y, z = 0) {
    // Turn the nose toward the viewer and a little above the horizon.
    const horizontal = x * cos(.22) - z * sin(.22)
    return {
      x: horizontal * cos(.13) - y * sin(.13),
      y: horizontal * sin(.13) + y * cos(.13),
      z: x * sin(.22) + z * cos(.22)
    }
  }

  function build() {
    const marks = []
    const points = []
    function draw(vertices, fill, stroke, weight) {
      marks.push({ vertices, fill, stroke, weight })
      points.push(...vertices)
    }
    function line(path, stroke, weight = 1.3) {
      draw(path.map(p => point(...p)), null, stroke, weight)
    }
    function plate(path, fill, edge = iron, weight = 1.4) {
      draw(path.map(p => point(...p)), fill, edge, weight)
    }
    function disc(x, y, z, radius, fill, edge = iron, weight) {
      const path = Array.from({ length: 36 }, (_, i) => {
        const a = i * PI / 18
        return point(x + radius * cos(a), y + radius * sin(a), z)
      })
      draw(path, fill, edge, weight)
    }

    // Upper and lower rudders and the tail rotor.
    for (const side of [-1, 1]) {
      const fin = (x, y) => [x, 2 + side * y, 0]
      plate([fin(-33, 2), fin(-36, 11), fin(-31, 11), fin(-17, 4), fin(-25, 0)], "#b93b21")
      plate([fin(-32, 2), fin(-34.3, 11), fin(-32.8, 11), fin(-30.2, 2)], cream)
      plate([fin(-28, 2), fin(-30.8, 10.9), fin(-29, 10), fin(-26, 2)], "#fa9245")
      line([fin(-35.9, 11), fin(-31, 11), fin(-17, 4)], gold, 2.6)
    }
    plate([[-36, 1], [-36, 3], [-26, 4], [-26, 0]], iron)
    line([[-33, -2], [-33, 6]], iron, 3)
    plate([[-36, 2], [-29, 2.7], [-23, 1.6], [-31, .9]], "#d49448")

    function skin(t, angle) {
      const radius = 10.8 * sin(t)
      return point(3 - 32 * cos(t), 2 + radius * sin(angle), radius * cos(angle))
    }
    function ribbon(t0, t1, a0, a1, color, length) {
      const edge = (a) => Array.from({ length: length + 1 },
        (_, i) => skin(t0 + (t1 - t0) * i / length, a))
      draw([...edge(a0), ...edge(a1).reverse()], color, color, .65)
    }

    // Draw the far edges before the front. A warm sun grazes the upper ribs.
    const cloth = ["#172c38", "#1b343e", "#253d44", "#513b35", "#863722",
      "#b33f22", "#d34d24", "#eb672c", "#ff9044", "#ffbe66", "#ffe394", "#fff2c7"]
    for (const side of [1, -1]) {
      for (let i = 9; i >= 0; i--) {
        const rib = side > 0 ? Math.min(11, i + 6) : Math.max(0, 5 - i)
        const start = side * .178 * i
        const end = start + side * .178
        ribbon(0, PI, start, end, cloth[rib], 70)
        for (const [from, to] of [[0, .43], [.68, .82], [2.48, 2.63], [2.74, PI]]) {
          const linen = rib < 3 ? "#283a42" : rib < 6 ? "#b87b44" : rib < 8 ? "#f1c376" : cream
          ribbon(from, to, start, end, linen, 16)
        }
      }
    }
    for (const a of [-.72, -.54, -.36, -.18, 0, .18, .36, .54, .72, .9]) {
      const rib = Array.from({ length: 70 }, (_, i) => skin(i * PI / 69, a))
      draw(rib, null, a < 0 ? "#15283585" : "#8f381c73", 1.1)
    }
    for (const t of [.42, .68, .82, 1.07, 1.32, 1.57, 1.82, 2.07, 2.32, 2.48, 2.63, 2.75]) {
      const path = Array.from({ length: 42 }, (_, i) => skin(t, (i - 20) * .061))
      draw(path, null, "#612c24a1", 2)
      draw(path.slice(21), null, "#ffe4a98a", .9)
    }
    ribbon(.18, PI - .1, -.205, -.17, gold, 70)
    ribbon(.24, PI - .12, -.139, -.129, cream, 70)
    for (const t of [1.06, 1.31, 1.56, 1.81, 2.06, 2.31]) {
      for (const side of [-1, 1]) {
        const linePath = [skin(t, -.185), point(2 - 18 * cos(t) + side * 1.6, -10, 1.4)]
        draw(linePath, null, "#252f36c4", 1.25)
      }
    }

    // Brass sun with wings, painted along the middle rib.
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const p = (u, v) => [3 + s * u, 2.5 + v - i * .57, 10.84]
        plate([p(1.6, 1), p(6 - i, 1), p(5.2 - i, .62), p(1.6, .62)], cream, null)
      }
    }
    disc(3, 2.8, 10.85, 2.1, "#752e22", gold, 3)
    disc(3, 2.8, 10.94, 1.65, iron, cream)
    plate([[3, 4.3, 11], [3.35, 3.15, 11], [4.45, 2.8, 11], [3.35, 2.45, 11],
      [3, 1.3, 11], [2.65, 2.45, 11], [1.55, 2.8, 11], [2.65, 3.15, 11]], gold, null)

    // Suspended cabin, glass panes, lower keel and outboard engine.
    plate([[-13, -9.5], [18, -9.5], [16.4, -12.6], [11, -14.2], [-7, -14.2], [-11, -12.5]], "#293c42")
    plate([[-11, -12.4, 1], [16.5, -12.4, 1], [11, -14.2, 1], [-7, -14.2, 1]], "#a84022")
    line([[-13, -9.5, 2], [18, -9.5, 2]], gold, 3.2)
    line([[-11, -12.4, 2], [16.4, -12.4, 2]], gold, 2.5)
    for (let i = 0; i < 16; i++) {
      const x = -10.8 + i * 1.7
      plate([[x, -10, 2], [x + 1.24, -10, 2], [x + 1.24, -11.5, 2], [x, -11.5, 2]], i % 4 ? "#ffc76c" : cream)
    }
    plate([[-16, -10.7, 3], [-10, -10.7, 3], [-8.75, -11.9, 3], [-10, -12.9, 3], [-16, -12.9, 3]], rust, iron, 2)
    line([[-16, -10.9, 3], [-10, -10.9, 3]], cream, 2)
    line([[-16.6, -15.1, 1.8], [-16.6, -8.6, 4.2]], iron, 4.8)
    disc(-16.6, -11.8, 3, .47, gold)
    return { marks, points }
  }

  function sky() {
    const layer = document.createElement("canvas")
    layer.width = 1800
    layer.height = 1125
    const c = layer.getContext("2d")
    c.scale(1.5, 1.5)
    let light = c.createLinearGradient(0, 0, 90, 750)
    for (const [at, color] of [[0, "#126077"], [.44, "#7cb7bb"], [.75, "#fdc692"], [1, "#f38a5e"]]) {
      light.addColorStop(at, color)
    }
    c.fillStyle = light
    c.fillRect(0, 0, 1200, 750)
    light = c.createRadialGradient(316, 198, 84, 316, 198, 340)
    light.addColorStop(0, "#ffe2a491")
    light.addColorStop(1, "#fce8c400")
    c.fillStyle = light
    c.fillRect(0, 0, 1200, 750)
    c.beginPath()
    c.arc(316, 198, 92, 0, 2 * PI)
    c.fillStyle = "#fff3cc"
    c.fill()

    let seed = 25
    function random() {
      seed = seed * 16807 % 2147483647
      return seed / 2147483647
    }
    function cloud(x, y, radius, colors) {
      const skyLight = c.createLinearGradient(0, y - radius * 1.3, 0, y + radius * 1.1)
      colors.forEach((shade, i) => skyLight.addColorStop(i / (colors.length - 1), shade))
      c.fillStyle = skyLight
      c.beginPath()
      for (let i = -8; i <= 8; i++) {
        const r = radius * (.3 + random() * .8) * (1 - Math.abs(i) / 10)
        const cx = x + .29 * i * radius
        const cy = y + Math.abs(i) * radius * .05
        c.moveTo(cx + r, cy)
        c.arc(cx, cy, r, 0, PI * 2)
      }
      c.fill()
    }
    for (let i = 0; i < 45; i++) {
      c.fillStyle = "#fdf3d43a"
      c.beginPath()
      c.ellipse(random() * 1200, 70 + random() * 400, 30 + random() * 190, 1 + random() * 3, -.09, 0, 2 * PI)
      c.fill()
    }
    const far = ["#fff7c6", "#ffdaac", "#f59d72", "#9f7770"]
    const near = ["#ffd399", "#f3925b", "#90515a", "#433348"]
    cloud(954, 212, 75, far)
    cloud(1051, 280, 140, far)
    cloud(1070, 394, 193, far)
    cloud(72, 370, 83, far)
    cloud(116, 508, 178, far)
    for (let i = 0; i < 17; i++) cloud(i * 84, 611 + random() * 90, 75 + random() * 83, far)
    for (let i = 0; i < 10; i++) cloud(i * 136, 762 + random() * 80, 160 + random() * 80, near)
    const image = c.getImageData(0, 0, layer.width, layer.height)
    for (let i = 0; i < image.data.length; i += 4) {
      const grain = (random() - .5) * 12
      for (let j = 0; j < 3; j++) image.data[i + j] += grain
    }
    c.putImageData(image, 0, 0)
    return layer
  }

  let background
  function paint(canvas, ship, width, height, distance) {
    const c = canvas.getContext("2d")
    background ??= sky()
    c.drawImage(background, 0, 0)
    c.save()
    c.translate(canvas.width / 2, canvas.height / 2)
    c.scale(1.5, 1.5)
    c.lineJoin = "round"
    for (const { vertices, fill, stroke, weight } of ship.marks) {
      c.beginPath()
      for (const vertex of vertices) {
        const p = Framing.project(vertex, distance)
        c.lineTo(p.x, -p.y)
      }
      if (fill) {
        c.closePath()
        c.fillStyle = fill
        c.fill()
      }
      if (stroke) {
        c.lineWidth = weight ?? 1.4
        c.strokeStyle = stroke
        c.stroke()
      }
    }
    c.fillStyle = "#061d2ba6"
    c.beginPath()
    c.rect(-600, -375, 1200, 750)
    c.rect(-width / 2, -height / 2, width, height)
    c.fill("evenodd")
    c.strokeStyle = "#fffdeac4"
    c.lineWidth = 1.5
    c.strokeRect(-width / 2, -height / 2, width, height)
    c.strokeStyle = "#fffdf1"
    c.lineWidth = 6
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        c.beginPath()
        c.moveTo(x * (width / 2 - 38), y * height / 2)
        c.lineTo(x * width / 2, y * height / 2)
        c.lineTo(x * width / 2, y * (height / 2 - 38))
        c.stroke()
      }
    }
    c.restore()
  }
  return { build, paint }
})()
