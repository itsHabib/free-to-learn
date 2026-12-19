// A hand-keyed illustration. Interpolate between drawings of a falling
// gold drop, a crown and the last rings. All positions are in picture units.
function splashIllustrator(canvas) {
  const c = canvas.getContext('2d')
  c.scale(2, 2)
  c.lineJoin = c.lineCap = 'round'
  const backdrop = document.createElement('canvas')
  backdrop.width = canvas.width
  backdrop.height = canvas.height

  function colour(g, stops) {
    stops.forEach((tone, i) => g.addColorStop(i / (stops.length - 1), tone))
    return g
  }
  function vertical(y1, y2, ...tones) {
    return colour(c.createLinearGradient(0, y1, 0, y2), tones)
  }
  function glow(x, y, rx, ry, ...tones) {
    c.save()
    c.translate(x, y)
    c.scale(rx, ry)
    c.fillStyle = colour(c.createRadialGradient(0, 0, 0, 0, 0, 1), tones)
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  function path(d, fill, line, width = 2) {
    const p = new Path2D(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (!line) return
    c.strokeStyle = line
    c.lineWidth = width
    c.stroke(p)
  }
  function ellipse(x, y, rx, ry, tone, turn = 0) {
    c.fillStyle = tone
    c.beginPath()
    c.ellipse(x, y, rx, ry, turn, 0, 2 * Math.PI)
    c.fill()
  }
  function studio() {
    c.fillStyle = vertical(0, 600, '#1f153d', '#84294a', '#ec5048', '#f99c55', '#b73546', '#240e41')
    c.fillRect(0, 0, 960, 600)
    glow(460, 315, 460, 392, '#fffabc', '#ffaf3a', '#ff352c00')
    glow(72, 166, 312, 408, '#cf297b8f', '#e8296400')
    glow(886, 127, 278, 430, '#59236ade', '#8e1f5c00')
    const halos = [[95, 263, 42], [828, 238, 57], [190, 185, 19], [535, 106, 60], [901, 86, 22], [700, 137, 10], [23, 82, 113], [303, 289, 50]]
    for (const [x, y, r] of halos) {
      glow(x, y, r, r, '#fff1c918', '#fff1c918', '#ffbb6d00')
    }
    c.fillStyle = vertical(330, 600, '#ffc43c00', '#d04b5f', '#861f61', '#200e3d')
    c.fillRect(0, 330, 960, 270)
    glow(459, 426, 602, 171, '#fffadd', '#ff9d2a', '#ff255500')
    for (let i = 0; i < 80; i++) {
      const x = 474 + 475 * Math.sin(i * 1.53)
      const y = 366 + (i * 67 % 237)
      ellipse(x, y, 4 + (i * 19 % 71), (i % 4 + 1) / 2, i % 3 ? '#ffa0492d' : '#ffeaa436')
    }
    backdrop.getContext('2d').drawImage(canvas, 0, 0)
  }

  function drop(x, y, r, stretch = 1, tilt = 0) {
    if (r < .2) return
    c.save()
    c.translate(x, y)
    c.rotate(tilt)
    c.scale(r, r * stretch)
    const glass = colour(c.createRadialGradient(.06, .38, .04, 0, 0, 1), [
      '#fffbc9', '#ffca13', '#f3560e', '#8e1738', '#3c1642', '#ffa42a'
    ])
    ellipse(0, 0, 1, 1, glass)
    path('M-.95 .12C-.95 -.68 -.38 -1.09 .39 -.86C-.4 -.9 -.83 -.47 -.95 .12', '#fffccc')
    path('M-.81 -.13Q-.41 -.72 .74 -.42Q.21 -.81 -.28 -.71Q-.72 -.56 -.81 -.13', '#ff9c76')
    path('M-.77 .57Q.09 1.01 .78 .42Q.16 1.36 -.77 .57', '#fff774')
    ellipse(-.41, -.53, .32, .16, '#fffef2', -.52)
    ellipse(.67, .05, .08, .21, '#ffeec8', -.13)
    ellipse(.08, .61, .33, .11, '#ffffd4', -.26)
    c.restore()
  }
  function rings(width, strength) {
    c.save()
    c.translate(480, 430)
    c.globalAlpha = strength
    for (const [i, tone] of ['#ffbd54', '#fad378', '#ff7b43', '#ff555c'].entries()) {
      const radius = width + i * 62
      c.save()
      c.scale(radius / 300, (.9 * radius + 21) / 300)
      path('M-300 0C-300 -67 299 -69 300 0C298 77 -302 77 -300 0Z', null, '#620e46', 13 - i * 2)
      path('M-300 -3C-301 71 300 72 300 -3C299 83 -308 81 -300 -3', tone)
      path('M-258 -27C-140 -69 155 -66 267 -26M-215 32Q-141 51 -47 51M124 48Q217 38 265 19', null, '#fff6aa', 3 - i * .56)
      c.restore()
    }
    c.restore()
  }

  function crown(height, width) {
    if (height < .01) return
    c.save()
    c.translate(480, 421)
    c.scale(width / 270, height)
    const rear = 'M-250 10Q-207 -57 -261 -187C-200 -94 -200 -143 -181 -278C-163 -139 -118 -139 -87 -263C-74 -138 -8 -155 8 -308C30 -173 83 -171 120 -266C137 -138 179 -137 214 -254Q187 -74 265 -194Q211 -121 242 1Z'
    path(rear, vertical(-298, 3, '#ffe177', '#ff7822', '#bd2144', '#ff8629', '#741447'), '#ffef93', 6)
    path('M-185 -238Q-173 -116 -128 -77Q-185 -108 -185 -238M-87 -229Q-67 -133 -34 -94Q-83 -115 -87 -229M9 -252Q19 -174 64 -133Q32 -128 9 -252M121 -237Q124 -166 150 -122Q112 -150 121 -237M211 -228Q192 -124 188 -108Q165 -123 211 -228', '#ffcb42')
    path('M-242 -146Q-129 -91 -42 -141Q-4 -152 35 -143Q155 -88 235 -151L179 -34L-141 -33Z', '#fd9f33b0')
    ellipse(0, -22, 222, 42, '#771642')
    ellipse(-32, -28, 162, 28, '#a6233f')
    ellipse(0, -14, 126, 12, '#401435')
    const front = 'M-261 -187C-212 -66 -187 -67 -144 -171C-143 -44 -85 -21 -46 -138C-35 -40 36 -17 74 -151C66 -41 135 -38 169 -192Q167 -44 265 -194C221 -58 208 -28 263 3C172 87 -173 73 -274 0C-188 -18 -246 -112 -261 -187Z'
    path(front, vertical(-188, 57, '#fff475', '#f76415', '#ae1646', '#5a0f48', '#e43622', '#ffba22', '#951338'), '#ffce46', 5)
    path('M-242 -139Q-202 -36 -157 -135C-186 1 -204 -55 -226 -86Q-193 -15 -246 2Q-207 -38 -242 -139M-142 -137Q-102 -9 -58 -104Q-86 7 -110 -17Q-127 -32 -142 -137M-33 -110Q12 -2 61 -111Q11 16 -33 -110M84 -102Q108 -24 160 -143Q104 22 84 -102M169 -141Q181 -60 248 -156Q220 -90 198 -81Q167 -74 169 -141', '#ffb020')
    path('M-218 -49Q-182 -2 -160 -109Q-183 -30 -166 -6Q-146 22 -216 -10ZM-40 -86Q-32 -41 -5 -24Q-58 -39 -55 -7Q-74 -27 -40 -86M75 -110Q67 -54 96 -32Q57 -46 39 6Q35 -27 75 -110M192 -63Q219 -86 236 -122Q196 -41 228 -24Q195 -40 186 -12Z', '#fff25c')
    path('M-225 4Q-157 58 34 39C116 34 201 27 238 -11C197 13 119 22 77 20Q-101 4 -225 4', '#ff6815')
    path('M-244 2Q-140 58 9 50Q167 50 255 0Q132 99 -142 55Q-230 33 -244 2', '#ffdf5a')
    path('M-241 -146Q-201 -49 -148 -159M-142 -147Q-125 -31 -76 -88M-41 -112Q-17 -34 23 -70M76 -136Q87 -24 144 -108M170 -161Q178 -71 246 -164M-209 25Q-149 48 -40 52M82 49Q172 46 236 5', null, '#fff7bb', 5)
    for (const [x, y, r] of [[-261,-187,11],[-181,-278,13],[-87,-263,9],[8,-308,12],[120,-266,9],[214,-254,13],[265,-194,13],[-144,-171,15],[-46,-138,9],[74,-151,12],[169,-192,10]]) {
      drop(x, y, r, 1.1)
    }
    c.restore()
  }

  // Columns are frame, crown height, half width, drop centre and drop radius.
  const poses = [
    [0, 0, 0, 33, 28], [56, 0, 0, 213, 38], [84, 0, 0, 410, 37],
    [88, .03, 65, 425, 0], [101, .42, 158, 420, 0], [116, .85, 232, 420, 0],
    [125, 1, 270, 420, 0], [132, .90, 288, 420, 0], [149, .54, 329, 420, 0],
    [168, .1, 383, 420, 0], [184, 0, 414, 420, 0], [240, 0, 560, 420, 0]
  ]
  function pose(frame) {
    const i = Math.max(1, poses.findIndex(row => row[0] >= frame))
    const from = poses[i - 1]
    const to = poses[i]
    const t = (frame - from[0]) / (to[0] - from[0])
    return from.map((n, index) => n + (to[index] - n) * t)
  }

  function paint(frame) {
    const [, height, width, y, radius] = pose(frame)
    c.drawImage(backdrop, 0, 0, 960, 600)
    if (width > 0) rings(width, Math.min(1, (frame - 84) / 12, (250 - frame) / 75))
    const span = radius ? radius * 3 : width
    glow(480, 439, span, 28, '#66163594', '#65123700')
    if (radius) {
      ellipse(480, 430, radius * 1.6, radius * .25, '#ffd852')
      drop(480, y, radius, 1.04)
    }
    crown(height, width)
    c.save()
    c.setLineDash([6, 7])
    path('M439 99.8H537', null, '#fff9ed', 2.8)
    c.restore()
    if (height < .04) return
    for (let i = 0; i < 34; i++) {
      // Leave room around the drops already attached to the crown.
      if ([3, 10, 11, 28, 30].includes(i)) continue
      const side = i % 2 ? 1 : -1
      const x = 480 + side * width * (.15 + (i * 47 % 117) / 83)
      const top = 421 - height * (54 + i * 71 % 311)
      drop(x, top, (3 + (i * 7 % 11)) * height, 1.25, side * .54)
    }
  }
  studio()
  return paint
}
