// Each painted plane has extra scenery beyond both sides of the frame.
// The camera can move without exposing a blank edge or redrawing the trees.
const Alpine = (() => {
  const ink = "#092935"
  const snow = "#fff8dc"
  const gutter = 180
  const scale = 1.5
  let seed
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }

  function polygon(c, points, fill, stroke, width = 2) {
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
    if (fill) {
      c.closePath()
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke()
    }
  }
  function gradient(c, y, endY, top, bottom) {
    const light = c.createLinearGradient(0, y, 0, endY)
    light.addColorStop(0, top)
    light.addColorStop(1, bottom)
    return light
  }

  function mountains(c) {
    c.fillStyle = gradient(c, 0, 540, "#69bccc", "#ffdda0")
    c.fillRect(-gutter, 0, 1560, 750)
    c.fillStyle = "#fff4cb"
    c.beginPath()
    c.arc(315, 219, 109, 0, Math.PI * 2)
    c.fill()
    for (let i = 0; i < 43; i++) {
      const x = random() * 1540 - gutter
      const y = 75 + random() * 245
      const w = 30 + random() * 210
      polygon(c, [[x, y], [x + w, y - 14], [x + w * .65, y - 4]], "#fff9ec59")
    }
    const distant = [[-180, 247], [25, 330], [170, 159], [244, 215], [263, 211], [395, 348],
      [475, 293], [660, 422], [954, 255], [1118, 170], [1200, 271], [1380, 166]]
    polygon(c, [...distant, [1380, 750], [-180, 750]], gradient(c, 130, 600, "#658494", "#ffcba1"))
    polygon(c, [[33, 325], [170, 159], [244, 215], [263, 211], [395, 348], [249, 254],
      [233, 262], [183, 207], [220, 301], [157, 257], [89, 358], [114, 267]], "#ffdcae")
    polygon(c, [[115, 274], [170, 159], [157, 246], [87, 356]], "#fff2d1")

    // A ridge in warm light, with broken blue faces turned away from the sun.
    const summit = [[-180, 446], [154, 313], [358, 452], [492, 379], [596, 284],
      [664, 313], [744, 232], [763, 232], [869, 98], [898, 122], [922, 174], [947, 187],
      [997, 273], [1032, 253], [1170, 356], [1296, 287], [1380, 329]]
    polygon(c, [...summit, [1380, 750], [-180, 750]], gradient(c, 95, 570, "#2d5069", "#a0c3ca"))
    polygon(c, [[382, 446], [596, 284], [658, 315], [747, 229], [760, 234], [869, 98],
      [839, 193], [861, 175], [807, 262], [813, 271], [725, 375], [760, 305], [622, 438],
      [677, 349], [528, 432], [578, 355]], "#ffdda7")
    polygon(c, [[665, 321], [741, 231], [758, 239], [869, 98], [807, 211], [767, 244], [692, 352], [718, 293]], snow)
    polygon(c, [[869, 98], [898, 122], [922, 174], [947, 187], [992, 267], [938, 229],
      [926, 251], [919, 203], [889, 167], [895, 205], [878, 178], [869, 235], [873, 145]], "#92b9c8")
    polygon(c, [[837, 191], [861, 175], [807, 262], [813, 271], [725, 375], [833, 297],
      [873, 180], [842, 250], [834, 249]], "#183f59")
    polygon(c, [[991, 287], [1032, 253], [1170, 356], [1296, 287], [1176, 391], [1031, 269],
      [1035, 292], [935, 334]], "#f6d4aa")
    polygon(c, [[794, 439], [875, 261], [862, 353], [950, 292], [891, 361], [1125, 393],
      [922, 413], [1177, 517], [887, 453], [754, 537]], "#a7cbd1")
    for (let i = 0; i < 65; i++) {
      const x = 710 + random() * 115
      const y = 342 - (x - 710) * 1.05 + random() * 67
      polygon(c, [[x, y], [x - 10, y + 15], [x - random() * 62, y + 57]], "#a9d3d248")
    }
    c.fillStyle = gradient(c, 300, 570, "#ffd3a300", "#ffdfb5")
    c.fillRect(-gutter, 300, 1560, 450)
  }

  function pine(c, x, ground, height, shade, light) {
    c.save()
    c.translate(x, ground)
    c.scale(height, height)
    c.fillStyle = shade
    c.fillRect(-.013, -.95, .026, .95)
    for (let i = 0; i < 17; i++) {
      const y = i * .052 - 1
      const w = (i + 2) * .011 * (.74 + random() * .45)
      const h = .08 + .13 * random()
      for (const side of [-1, 1]) {
        const length = side * w * (.72 + random() * .5)
        const path = [[0, y], [length * .25, y + h * .46], [length * .3, y + h * .27],
          [length * .65, y + h * .65], [length * .64, y + h * .51], [length, y + h * .92],
          [length * .84, y + h * .88], [length * .88, y + h], [0, y + h * .7]]
        polygon(c, path, shade)
        if (side === -1 && light) polygon(c, path.slice(0, 6).concat([[length * .22, y + h * .65]]), light)
      }
    }
    c.restore()
  }

  function foothills(c) {
    for (let i = 0; i < 3; i++) {
      const shade = ["#54859a", "#32647a", "#113c50"][i]
      const slope = x => 555 + i * 88 - Math.abs(x - 604) * (.29 + i * .04)
        + 28 * Math.sin(x / 145 + i * 2)
      const edge = Array.from({ length: 80 }, (_, j) => [j * 20 - gutter, slope(j * 20 - gutter)])
      polygon(c, [...edge, [1380, 750], [-180, 750]], shade)
      for (let x = -190; x <= 1390; x += 4 + random() * 8) {
        const h = (11 + i * 16) * (1 + random() * 1.8)
        const y = slope(x) + 12
        polygon(c, [[x, y - h], [x - h * .16, y], [x + h * .18, y]], shade)
      }
    }
    polygon(c, [[206, 589], [522, 708], [622, 656], [751, 630], [829, 636], [973, 545],
      [1327, 535], [1380, 750], [-180, 750], [-135, 413]], "#c1dedb")
    polygon(c, [[169, 605], [508, 721], [637, 667], [889, 612], [674, 689], [494, 750], [231, 747]], snow)
    // Small rooflines give scale to the valley floor.
    for (let i = 0; i < 21; i++) {
      const x = 557 + random() * 217
      const y = 718 - (x - 557) * .32 + random() * 30
      c.fillStyle = "#a86548"
      c.fillRect(x, y, 15, 9)
      polygon(c, [[x - 3, y], [x + 4, y - 6], [x + 13, y - 6], [x + 18, y]], ink)
      c.fillStyle = "#ffda83"
      c.fillRect(x + 5, y + 3, 3, 3)
    }
  }

  function tram(c) {
    const scarlet = "#dc3121"
    const red = "#8a1821"
    const beam = (points, color, width) => polygon(c, points, null, color, width)
    const plate = (points, color) => polygon(c, points, color, ink, 3)
    beam([[-180, 303], [1380, -9]], "#183b45", 4)
    beam([[-180, 283], [1380, -29]], "#183b45", 7)
    beam([[619, 121], [594, 155], [575, 245], [587, 273]], ink, 25)
    beam([[614, 122], [587, 154], [569, 245], [581, 273]], "#467282", 6)
    beam([[632, 128], [635, 173], [607, 260]], ink, 5)
    c.save()
    c.translate(603, 131)
    c.rotate(-Math.atan(.2))
    c.fillStyle = ink
    c.fillRect(-71, -13, 142, 20)
    for (const x of [-59, -32, 32, 59]) {
      c.beginPath()
      c.arc(x, -11, 11, 0, 2 * Math.PI)
      c.fill()
      c.fillStyle = "#8cabaf"
      c.fillRect(x - 3, -14, 6, 6)
      c.fillStyle = ink
    }
    c.restore()
    c.fillStyle = ink
    c.fillRect(523, 251, 150, 26)
    c.fillStyle = "#d7c6aa"
    c.fillRect(538, 254, 120, 4)
    plate([[426, 315], [447, 277], [651, 257], [748, 278], [771, 319], [777, 439],
      [756, 523], [694, 558], [463, 534], [429, 477], [415, 369]], scarlet)
    plate([[652, 258], [749, 278], [771, 319], [777, 439], [756, 523], [694, 558],
      [666, 528], [686, 455], [678, 326]], red)
    plate([[427, 310], [443, 281], [650, 258], [750, 279], [758, 297],
      [650, 286], [444, 309]], "#ff7742")
    plate([[444, 318], [647, 301], [664, 330], [666, 437], [434, 424], [430, 367]], ink)
    const glass = gradient(c, 316, 425, "#154863", "#8dd1cb")
    for (const offset of [0, 106]) {
      const x = 448 + offset
      const top = 326 - offset * .084
      polygon(c, [[x, top], [x + 88, top - 7], [x + 94, top + 12], [x + 95, 420],
        [x, 414], [x - 4, top + 37]], glass)
      polygon(c, [[x - 1, 388], [x + 27, 357], [x + 46, 389], [x + 59, 381], [x + 95, 409],
        [x + 95, 420], [x, 414]], "#376d78")
      polygon(c, [[x + 47, top - 4], [x + 73, top - 6], [x + 28, 413], [x + 7, 413]], "#cff7e949")
    }
    plate([[686, 311], [746, 318], [758, 346], [762, 423], [698, 435], [698, 344]], "#113647")
    beam([[718, 320], [725, 431]], ink, 6)
    plate([[421, 435], [665, 449], [777, 434], [773, 452], [664, 470], [424, 454]], snow)
    beam([[425, 455], [665, 471], [774, 452]], "#ff974e", 4)
    plate([[450, 511], [659, 531], [756, 509], [748, 531], [693, 558], [463, 534]], ink)
    beam([[448, 286], [647, 264]], "#ffc799", 6)
    beam([[438, 321], [428, 364], [438, 422]], "#ff9255", 4)
    beam([[546, 312], [552, 451], [552, 523]], red, 3)
    beam([[454, 487], [508, 491]], snow, 3)
    beam([[597, 498], [652, 502]], snow, 3)
    polygon(c, [[533, 502], [549, 479], [566, 504], [556, 499], [548, 492], [542, 499]], snow)
    for (const x of [462, 619]) {
      c.fillStyle = ink
      c.fillRect(x, 470 + (x - 462) * .07, 21, 5)
    }
  }

  function pines(c) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 17; i++) {
        const x = 600 + side * (280 + 34 * i)
        pine(c, x, 845, 152 + 22 * i + random() * 109, "#174754", "#386672")
      }
      for (let i = 0; i < 10; i++) {
        const x = 600 + side * (365 + 54 * i)
        pine(c, x, 847, 348 + 45 * i + random() * 100, ink, "#11404e")
      }
    }
    pine(c, 128, 817, 628, "#072432", "#2b505a")
    pine(c, 1130, 851, 691, "#082637", "#28515e")
  }

  function plane(paint) {
    const layer = document.createElement("canvas")
    layer.width = (1200 + 2 * gutter) * scale
    layer.height = 750 * scale
    const c = layer.getContext("2d")
    c.scale(scale, scale)
    c.translate(gutter, 0)
    c.lineJoin = "round"
    paint(c)
    return layer
  }

  function makeScene(canvas) {
    seed = 84
    const c = canvas.getContext("2d")
    const layers = { peak: plane(mountains), ridge: plane(foothills), tram: plane(tram), trees: plane(pines) }
    function draw(offsets) {
      for (const [name, image] of Object.entries(layers)) {
        c.drawImage(image, (offsets[name] - gutter) * scale, 0)
      }
    }
    return { draw }
  }
  return { makeScene }
})()
