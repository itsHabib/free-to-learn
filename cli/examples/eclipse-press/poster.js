// Paint in design coordinates so the same lines reach every backing grid.
function paintPoster(canvas) {
  const ctx = canvas.getContext('2d')
  ctx.scale(canvas.width / 640, canvas.height / 400)
  const navy = '#251d43'
  const shade = '#452753'
  const ink = '#181838'
  const peach = '#ffbd72'
  const gold = '#ffe09a'
  const cream = '#fff6c8'
  const orange = '#f96437'
  const tau = 2 * Math.PI

  function path(shape, fill, edge, weight = 1) {
    const outline = new Path2D(shape)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill(outline)
    }
    if (!edge) return
    ctx.strokeStyle = edge
    ctx.lineWidth = weight
    ctx.stroke(outline)
  }

  function circle(x, y, radius, fill, edge, weight = 1) {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, tau)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (!edge) return
    ctx.lineWidth = weight
    ctx.strokeStyle = edge
    ctx.stroke()
  }

  function star(x, y, scale) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    path('M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12', cream)
    ctx.restore()
  }

  // A repeatable stipple keeps the print in register when the grid changes.
  let seed = 65
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function sky() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 282)
    gradient.addColorStop(0, '#9a294f')
    gradient.addColorStop(.44, '#f75639')
    gradient.addColorStop(1, '#ffbc5d')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 640, 400)
    for (let i = 0; i < 164; i++) circle(640 * random(), 240 * random(), .3 + random(), peach)
    for (const mark of [[73, 58, 1.3], [168, 95, .7], [110, 166, .5], [470, 50, .9], [555, 121, 1.2], [435, 169, .5], [51, 208, .7]]) {
      star(...mark)
    }
    path('M0 138H65L123 141H0M422 206H527L470 210H390M460 193H640V185H550M51 203H189L235 208H145M0 218H106L51 222H0', peach)
    path('M111 67L199 24M114 68L181 35M476 135L544 101', null, gold, .8)
    circle(111, 67, 2, cream)
    circle(476, 135, 2, cream)
  }

  function eclipse() {
    ctx.save()
    ctx.translate(306, 150)
    circle(0, 0, 120, null, peach, .85)
    circle(0, 0, 117, null, peach, .4)
    for (let ray = 0; ray < 180; ray++) {
      ctx.rotate(tau / 180)
      const length = ray % 9 === 0 ? 136 : 93 + 20 * random()
      path('M0 -55L' + (ray % 3 ? -.7 : -1.4) + ' -72L0 -' + length + 'L.65 -72Z', ray % 2 ? cream : gold)
    }
    circle(0, 0, 65, gold)
    circle(0, 0, 61, cream)
    circle(-3, -3, 58, navy)
    circle(-3, -3, 53, ink, '#32234a', 2)
    for (let y = -36; y <= 36; y += 4) {
      const w = Math.sqrt(42 ** 2 - y ** 2)
      path('M-' + w + ' ' + y + 'h' + (w * 2), null, '#2f2345', .65)
    }
    star(45, 39, 1.65)
    ctx.restore()
  }

  function cliffs() {
    path('M0 206L55 227 90 213 118 236 194 237 202 254 264 241 279 252 353 249 401 212 474 227 495 213 549 208 594 219 640 193V400H0Z', '#e65536')
    path('M0 170L32 179 42 219 62 230 92 232 113 253 233 284 302 267 350 267 376 242 435 233 449 206 494 198 513 206 564 197 578 167 640 155V400H0Z', '#ae3852')
    path('M0 193L22 203 41 240 97 250 112 271 184 300 315 286 352 272 380 248 433 236 400 256 410 275 387 296 466 299 540 234 575 232 608 178 640 173V400H0Z', shade)
    path('M500 204L456 211 442 241 448 218 399 250 433 238 451 204ZM598 163L584 170 568 202 528 220 561 198 578 166Z', orange)
    path('M640 211L597 227 566 270 531 269 488 305 407 300 340 311 309 316 237 314 192 326 64 300 0 241V400H640Z', navy)
    for (let i = 0; i < 9; i++) {
      const y = 276 + 2.5 * i
      path('M' + (294 + i * 4) + ' ' + (y + 14) + 'l54 -15 21 -17', null, i % 3 ? '#d14d4b' : peach, .8)
    }
    path('M0 284L65 298 100 309 166 313 225 315 273 334 304 333 358 349 467 321 551 354 640 317V400H0Z', ink)
  }

  function observatory() {
    // Ridge, telescope, split dome and raised gallery.
    path('M0 344L60 312 93 304H210L249 322 265 340 307 354 343 400H0Z', ink)
    path('M140 273L217 196 235 213 148 289Z', navy)
    path('M145 270L218 197 221 201 149 275Z', gold)
    path('M206 202L217 190 240 213 228 224Z', navy, ink, 1.5)
    path('M216 192L238 214M211 198L232 219', null, peach, 2)
    path('M79 273A70 70 0 0 1 219 273Z', navy)
    path('M79 273A70 70 0 0 1 149 203Q103 213 105 273Z', '#73335e')
    path('M139 205Q179 193 208 235L182 262Q176 218 139 205', peach)
    path('M155 205Q213 225 214 271H181Q178 219 155 205', '#f37842')
    for (let i = 0; i < 6; i++) {
      path('M149 205Q' + (151 + i * 8) + ' 212 ' + (148 + i * 13) + ' 271', null, i < 3 ? peach : navy, 1.4)
    }
    path('M81 271A68 68 0 0 1 217 271M79 267H220', null, gold, 2)
    path('M76 273H222V316H76Z', navy)
    path('M155 275H220V313H155Z', '#e35339')
    path('M72 270H226V275H72ZM74 283H223V286H74ZM80 308H223V315H80Z', ink)
    path('M73 270H226M105 278H220M152 281H220', null, gold, 1.5)
    for (let x = 85; x <= 213; x += 12) {
      ctx.fillStyle = x < 150 ? peach : navy
      ctx.fillRect(x, 290, 6, 12)
    }
    path('M51 320L88 310 128 312 98 315ZM194 318L216 315 250 329 230 327ZM61 334L110 320 143 318 106 327ZM206 323L252 333 281 345 258 341Z', shade)
  }

  sky()
  eclipse()
  cliffs()
  observatory()
  ctx.fillStyle = cream
  ctx.font = '900 42px Arial, sans-serif'
  ctx.letterSpacing = '7px'
  ctx.fillText('ECLIPSE', 36, 377)
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = i % 2 ? '#fff5d221' : '#2714361c'
    ctx.fillRect(random() * 640, random() * 400, .6 + random(), .6)
  }
  path('M12 12H628V388H12Z', null, cream, 1)
}
