// One painted backdrop. Each hop borrows a few pixels from it.
function paintGarden(width, height) {
  const garden = document.createElement('canvas')
  garden.width = width
  garden.height = height
  const g = garden.getContext('2d')
  const tau = 2 * Math.PI
  const dark = '#173431'
  const poppy = ['#d02d32', '#ff6041', '#ff9a5c']
  const cream = ['#ffc373', '#fff0b9', '#fffde3']
  const pink = ['#b8375c', '#f66c85', '#ffb797']
  let seed = 204
  function random() {
    seed = Math.imul(seed, 48271) >>> 0
    return seed / 4294967296
  }
  function shape(d, color, stroke, weight = 1) {
    const path = new Path2D(d)
    if (color) {
      g.fillStyle = color
      g.fill(path)
    }
    if (!stroke) return
    g.lineWidth = weight
    g.strokeStyle = stroke
    g.stroke(path)
  }
  function dot(x, y, r, color) {
    g.fillStyle = color
    g.beginPath()
    g.arc(x, y, r, 0, tau)
    g.fill()
  }
  function leaf(x, y, angle, length, hue, reverse) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.scale((reverse ? -1 : 1) * length, length)
    shape('M0 0Q-58-61 9-122Q52-56 0 0', hue)
    shape('M0 0Q-9-70 9-122Q52-56 0 0', '#15253739')
    shape('M0 0Q-9-68 7-113M-2-38L-15-64M-2-53L15-80M-1-66L-8-88', null, '#e6e5818a', 1.2)
    g.restore()
  }
  function stem(x, y, lean, scale) {
    g.save()
    g.translate(x, y)
    g.scale(scale, scale)
    const path = 'M0 0 C' + lean + ' 170 ' + -lean + ' 340 30 670'
    shape(path, null, '#114535', 10)
    shape(path, null, '#94ba68', 3)
    leaf(lean * .28, 152, -.98, 1.15, '#3b8661')
    leaf(lean * .18, 206, .75, 1.15, '#1b6355', true)
    leaf(0, 298, -1.2, 1.25, '#277355')
    g.restore()
  }

  function blossom(x, y, size, colors, angle = 0) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.scale(size, .87 * size)
    // Veins and two overlapping rings of cupped petals.
    const fill = g.createLinearGradient(0, 0, 0, -104)
    colors.forEach((color, i) => fill.addColorStop(i * .5, color))
    for (let petal = 0; petal < 11; petal++) {
      g.rotate(2.4)
      g.save()
      const scale = (petal < 6 ? 1 : .76) + .08 * random()
      g.scale(scale, scale)
      shape('M0 2C-17 0-71-66-42-85Q-20-110-5-98Q14-110 24-94Q58-102 45-58Q33-15 0 2', fill, colors[2], 1.2)
      shape('M-5-2Q-47-55-38-78Q-32-60-3-14M-1-3Q12-32 13-80Q26-20 4-4', '#b5242e44')
      shape('M0-12Q-21-41-23-84M0-9Q-4-35 0-65M5-18Q23-45 28-82', null, '#fff8d280', 1.2)
      g.restore()
    }
    dot(0, 0, 28, dark)
    for (let i = 0; i < 38; i++) {
      g.rotate(.17)
      const radius = 26 + random() * 9
      shape('M0 0V-' + radius, null, '#392337', 1.8)
      dot(0, -radius, 1.6 + random() * 2.4, i % 3 ? '#ffb92a' : '#ffe484')
    }
    dot(0, 0, 16, '#92ab55')
    for (let i = 0; i < 11; i++) {
      g.rotate(tau / 11)
      shape('M0 0L0-14', null, '#3e6542', 3)
    }
    g.restore()
  }

  function field() {
    const sky = g.createLinearGradient(120, 0, 300, 660)
    sky.addColorStop(0, '#c9f1d1')
    sky.addColorStop(.42, '#59b6a0')
    sky.addColorStop(1, '#0d504a')
    g.fillStyle = sky
    g.fillRect(0, 0, width, height)
    for (let i = 0; i < 95; i++) dot(random() * width, random() * height, random() * 20, '#ffffc72b')
    for (let i = 0; i < 68; i++) {
      const x = random() * width
      const y = 400 + random() * 250
      leaf(x, y, (random() - .5) * 1.1, .4 + 1.8 * random(), '#407b6340')
    }
    for (let i = 0; i < 32; i++) {
      const x = i * 35
      leaf(x, 660, random() - .5, 1 + random() * 1.6, i % 2 ? '#27705b' : '#1d5246')
    }
    for (let i = 0; i < 9; i++) {
      leaf(-35, 120 + 65 * i, .87 + random(), 1 + random(), '#206451')
      leaf(1050, 65 + 72 * i, -1.6 + random(), .8 + random() * 1.3, '#347150')
    }
  }

  field()
  stem(602, 120, 40, .88)
  blossom(602, 120, .42, pink, -.3)
  stem(415, 199, -36, 1)
  blossom(415, 199, 1.1, poppy, .12)
  stem(770, 276, 110, 1)
  blossom(770, 276, 1.24, cream, -.3)
  stem(156, 289, 38, 1.12)
  blossom(156, 289, 1.34, cream, .33)
  stem(65, 493, 80, .9)
  blossom(65, 493, .66, pink)
  stem(906, 445, -26, .94)
  blossom(906, 445, .87, poppy, -.22)
  stem(632, 497, -77, 1.12)
  blossom(632, 497, 1.51, pink, -.12)
  stem(310, 555, -32, .94)
  blossom(310, 555, 1.33, poppy, .34)
  for (let i = 0; i < 18; i++) {
    leaf(i * 62, 689, random() * 2 - 1, .72 + random() * .5, i % 2 ? '#153e3c' : '#488655')
  }
  blossom(104, 654, .72, cream)
  blossom(837, 655, .8, cream)
  for (let i = 0; i < 155; i++) dot(random() * width, random() * height, .7 + random() * 2.3, '#ffec8aaf')
  for (let i = 0; i < 42000; i++) {
    g.fillStyle = i % 2 ? '#1738321d' : '#fff1ae30'
    g.fillRect(random() * width, random() * height, 1.2, .85)
  }
  return garden
}

// The paths, including the pollen and antennae, fit inside the sprite bounds.
function paintBee(g, point, left) {
  const ink = '#252132'
  const light = '#fff9d7'
  const honey = '#ffb217'
  function draw(d, fill, edge, weight = 2.6) {
    const path = new Path2D(d)
    if (fill) {
      g.fillStyle = fill
      g.fill(path)
    }
    if (!edge) return
    g.lineWidth = weight
    g.strokeStyle = edge
    g.stroke(path)
  }
  function wing(x, y, angle, scale) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.scale(scale, scale)
    draw('M0 0C-90-2-90-60-55-53Q-29-50 0 0Z', '#f4ffffcf', '#246667', 2)
    draw('M-5-3Q-34-23-60-35M-28-17L-50-15M-39-24L-47-43', null, '#6ca89f', 1.5)
    draw('M-69-39Q-65-57-46-47', null, 'white', 4)
    g.restore()
  }
  g.save()
  g.translate(point.x, point.y)
  if (left) g.scale(-1, 1)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  draw('M-27 28L-45 44 -45 53M8 31L2 50 11 53M27 27L35 42 46 39M42 26L58 38 64 33', null, ink, 5)
  draw('M-63 18L-79 8 -61 5Z', ink)
  wing(17, -9, .34, .78)
  draw('M-67 7C-55-36 19-36 31 4C43 53-58 57-67 7Z', honey, ink, 4)
  draw('M-65 9Q-41 40 9 28Q-35 64-65 9', '#de6d15')
  draw('M-48-15Q-65 8-52 29L-37 37Q-52 7-31-21ZM-18-23Q-36 3-23 40L-6 39Q-16 4 0-19Z', ink)
  draw('M-20 34Q-42 21-51 39Q-59 56-35 53Q-25 52-20 34Z', '#ff941a', ink, 2)
  draw('M-44 42L-38 38M-35 44L-34 43', null, '#ffe890', 4)
  wing(8, -9, -.05, 1)
  draw('M3 23L-3 17 0 12 -5 7 0 4 -3-3 2-4 1-12 8-12 11-18 17-15 23-20 30-16 33-21 39-14Q50-4 41 23L29 33 20 31 14 35 9 29 4 31Z', honey, ink, 3)
  draw('M40-11Q28-37 41-40M51-12Q57-42 71-30', null, ink, 3.5)
  draw('M40-40L42-40M70-30H72', null, ink, 7)
  draw('M21 8Q28-21 56-12C88-1 73 36 46 34Q17 34 21 8', ink)
  draw('M49 3A5 5 0 1 0 59 3A5 5 0 1 0 49 3', light)
  draw('M43 17Q51 21 55 17', null, '#ff9e82', 4)
  g.restore()
}
