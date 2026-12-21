// Paint one large print. The lesson takes every crop from this same picture.
function reefPrint() {
  const print = document.createElement('canvas')
  print.width = 1920
  print.height = 1200
  const c = print.getContext('2d')
  c.scale(2, 2)
  c.lineJoin = c.lineCap = 'round'
  let seed = 77
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  function gradient(x, y, dx, dy, ...colours) {
    const g = c.createLinearGradient(x, y, dx, dy)
    colours.forEach((t, i) => g.addColorStop(i / (colours.length - 1), t))
    return g
  }
  function draw(path, fill, stroke, width = 1) {
    const p = new Path2D(path)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (!stroke) return
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke(p)
  }
  function dot(x, y, rx, ry, colour, angle = 0) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
    c.fillStyle = colour
    c.fill()
  }
  function blueWater() {
    c.fillStyle = gradient(0, 0, 50, 500, '#83f7db', '#16c4bc', '#007d95', '#06436a', '#101b49')
    c.fillRect(0, 0, 960, 600)
    const light = c.createRadialGradient(680, -20, 20, 680, -20, 610)
    light.addColorStop(0, '#fbffc8')
    light.addColorStop(.46, '#83ffe339')
    light.addColorStop(1, '#00224418')
    c.fillStyle = light
    c.fillRect(0, 0, 960, 600)
    for (let i = 0; i < 36; i++) {
      const x = random() * 1180
      const width = random() * 60 + 2
      const bend = x * .65 - 680
      const beam = gradient(0, 20, 0, 475, '#ecffec26', '#c9fff300')
      draw('M' + x + ' 0h' + width + 'l' + (bend + width) + ' 480h-' + width * 2 + 'Z', beam)
    }
    for (let i = 0; i < 175; i++) {
      const y = random() ** 2 * 80
      dot(random() * 960, y, random() * 64, random() * 4 + .4, '#e8ffdf44', (random() - .5) * .14)
    }
    for (let i = 0; i < 34; i++) {
      const x = 48 + random() * 410
      const y = 96 + x * .12 + 60 * Math.sin(i) + random() * 28
      const s = random() * .75 + .3
      c.save()
      c.translate(x, y)
      c.scale(s, s)
      c.rotate(-.16)
      draw('M-19 -8L-9 -1Q5 -13 18 0Q8 10 -9 2L-19 8Q-14 0 -19 -8', '#12597479')
      c.restore()
    }
    for (let i = 0; i < 425; i++) {
      const size = .4 + random() ** 4 * 2.6
      dot(random() * 960, random() * 490, size, size, '#d6ffea61')
    }
  }
  function branch(x, y, length, angle, depth, base, tip) {
    const dx = Math.sin(angle) * length
    const dy = -Math.cos(angle) * length
    const r = depth * 3.2
    const rib = 'M' + x + ' ' + y + 'q' + dx * .25 + ' ' + dy * .55 + ' ' + dx + ' ' + dy
    draw(rib, null, base, r)
    draw(rib, null, tip, r * .53)
    if (depth === 1) {
      dot(x + dx, y + dy - 1, 2.5, 3.5, tip)
      return
    }
    for (const d of [-1, 1]) {
      branch(x + dx, y + dy, length * (.58 + random() * .32), angle * .78 + d * (.23 + random() * .6), depth - 1, base, tip)
    }
  }
  function leaves(x, y, length, light, dark) {
    for (let i = 0; i < 11; i++) {
      c.save()
      c.translate(x, y)
      c.rotate((i - 5) * .26)
      const s = length / 100 * (.45 + random() * .65)
      c.scale(s, s)
      draw('M0 0Q-24 -33 0 -64Q16 -85 12 -100Q29 -78 12 -50Q-2 -31 0 0', gradient(0, 0, 11, -100, dark, light))
      draw('M-1 0Q-8 -33 5 -57L9 -61Q-4 -31 -1 0', '#8dffec52')
      c.restore()
    }
  }
  function reef() {
    for (const [x, y, size] of [[38, 390, 102], [162, 425, 64], [306, 397, 36], [888, 420, 94], [630, 454, 40]]) {
      branch(x, y, size, -.1, 5, '#0a6682', '#0b7189')
    }
    draw('M0 296Q123 250 149 365Q209 307 282 370Q429 336 534 431Q722 364 823 382Q883 284 960 346V600H0Z', '#0d4e74')
    leaves(389, 420, 108, '#18c8ad', '#092757')
    leaves(555, 465, 156, '#11999d', '#162655')
    branch(196, 411, 62, .22, 5, '#642a69', '#ff8477')
    branch(166, 398, 78, -.46, 5, '#812468', '#f55370')
    branch(805, 438, 71, -.15, 5, '#853872', '#ff7e64')
    branch(892, 380, 68, .18, 6, '#b13668', '#ffc27d')
    draw('M-20 480Q154 380 303 388Q383 384 468 440Q532 470 699 449L948 480L976 622H-20Z', gradient(0, 388, 0, 577, '#82dfc2', '#26879c', '#0c3e65'))
    draw('M110 446Q290 349 468 440Q401 418 352 432L296 427L340 421Q208 405 110 446', '#d9ffcc7f')
    for (let i = 0; i < 275; i++) {
      const x = random() * 960
      const y = 409 + random() * 150 + Math.abs(x - 288) * .16
      dot(x, y, random() * 6, random() * 2, i % 2 ? '#06527080' : '#e6ffcd73')
    }
    draw('M0 274Q93 272 128 329Q133 363 171 367L225 485L377 527Q507 489 599 440Q697 390 778 386Q901 299 960 329V600H0Z', gradient(0, 318, 0, 578, '#11345e', '#100f3d'))
    leaves(655, 488, 109, '#41ded6', '#132953')
    leaves(109, 444, 135, '#64eeaf', '#0e2857')
    leaves(839, 423, 145, '#12cba4', '#12326a')
    branch(727, 527, 61, 0, 5, '#bd3774', '#ff8e6b')
  }
  function star() {
    c.save()
    c.translate(288, 444)
    c.rotate(.16)
    c.scale(.91, .69)
    dot(2, 7, 68, 21, '#08455c88')
    for (let i = 0; i < 5; i++) {
      c.rotate(Math.PI * 2 / 5)
      draw('M-23 5Q-17 -34 -1 -70Q6 -82 9 -66L24 5Z', '#bf3657')
      draw('M-22 1Q-17 -36 0 -70Q8 -79 9 -64L24 3Z', gradient(0, 0, 0, -64, '#ff7052', '#ffad49'))
      draw('M-13 -10Q-8 -35 4 -69L-5 -14Z', '#ffdc72')
      for (let j = 0; j < 5; j++) dot(3, -20 - j * 9, 3.8 - j * .5, 3.4 - j * .4, '#ffedbd')
    }
    dot(0, 0, 15, 15, '#f35946')
    dot(0, 0, 9, 9, '#ffba63')
    c.restore()
  }
  function butterflyfish() {
    const navy = '#131c49'
    const gold = gradient(400, 126, 475, 314, '#fffd96', '#ffcb23', '#ff8b1f', '#de4931')
    const fin = gradient(300, 154, 410, 285, '#ffde3d', '#ff8e23', '#d34039')
    draw('M421 212Q379 182 318 145Q277 192 296 282Q340 292 424 245Z', fin, navy, 7)
    draw('M319 146Q279 195 297 280L316 281Q299 207 337 157Z', navy)
    draw('M322 151Q283 204 303 281', null, '#b1f6ef', 4)
    for (let i = 0; i < 12; i++) {
      draw('M407 230L' + (338 - Math.sin(i / 11 * Math.PI) * 23) + ' ' + (163 + i * 10.7), null, '#91253165', 1.55)
    }
    draw('M382 216Q362 178 335 153Q376 145 406 158Q388 116 356 80Q488 67 565 121L517 224Z', gold, navy, 5)
    draw('M357 81Q481 66 563 119Q488 86 369 96Z', navy)
    draw('M378 95Q492 85 566 125Q478 94 385 105Z', '#fff3b0')
    draw('M404 235Q364 291 368 332Q456 367 566 298Z', gold, navy, 6)
    draw('M371 307Q443 347 529 308Q460 351 366 328Z', navy)
    for (let i = 0; i < 11; i++) {
      draw('M' + (390 + i * 12) + ' 105l' + (38 - i * 5) + ' 65M' + (398 + i * 8) + ' 255l' + (-24 + i * 2) + ' 58', null, '#b8492878', 1.7)
    }
    draw('M410 227Q376 228 358 207L371 235L354 251Q375 244 406 250Z', gold)
    const body = 'M379 222C405 142 481 96 570 118Q620 126 674 190Q701 204 711 210L700 219Q679 221 669 237C636 303 548 326 462 299Q398 277 379 235Z'
    draw(body, gold, navy, 5)
    c.save()
    c.clip(new Path2D(body))
    draw('M368 197Q433 115 529 96Q430 184 424 300L384 270Q382 228 368 197M577 97Q489 213 501 331L544 321Q531 199 622 105Z', navy)
    const cream = gradient(0, 121, 0, 327, '#fffbee', '#fff5c1', '#9cd6d3')
    draw('M462 105Q373 201 412 289L426 290Q395 195 494 103ZM576 98Q461 215 500 326L511 314Q487 209 599 100Z', cream)
    draw('M580 99C632 169 637 228 589 303L623 290Q686 179 614 108Z', cream)
    draw('M589 110Q673 189 604 313L635 295Q701 190 616 113Z', navy)
    draw('M376 233Q546 327 692 222Q627 345 420 322Z', '#9e285034')
    for (let i = 0; i < 70; i++) {
      const x = 405 + random() * 167
      const y = 128 + random() * 145
      draw('M' + x + ' ' + y + 'q-5 7 0 12', null, '#fffacf36', 1.6)
    }
    draw('M423 153Q517 88 609 132Q501 108 423 172Z', '#ffffe789')
    c.restore()
    draw('M554 214Q511 211 459 261Q523 279 564 229Z', '#b54529a3')
    draw('M561 205Q495 198 463 246Q514 267 563 221Z', gradient(480, 246, 555, 201, '#f5692b', '#ffbe2f', '#fff599'), '#a94830', 2)
    for (let i = 0; i < 6; i++) draw('M554 215L' + (478 + i * 8) + ' ' + (237 + i * 2), null, '#c866246e', 1.7)
    draw('M566 170Q599 219 556 254M679 208Q691 218 705 214', null, '#763131', 3)
    draw('M574 173Q602 216 568 246', null, '#fff598', 3)
    draw('M588 213Q602 225 606 235M584 228L593 246M577 243L581 251', null, '#f06c26', 4)
    dot(640, 180, 22.5, 22.5, '#080f2d')
    dot(640, 180, 18, 18, '#ffd249')
    dot(640, 180, 14, 14, '#0f1a42')
    dot(642, 178, 10, 10, '#07091f')
    dot(645, 174, 5, 5, '#ffffff')
    dot(632, 185, 2.5, 2.5, '#7ce7f7')
    dot(678, 198, 2.5, 1.8, navy, .4)
  }
  function bubbles() {
    for (const [x, y, r] of [[713,185,5],[736,159,12],[719,129,7],[724,84,18],[754,52,8],[344,380,5],[330,357,9],[341,328,4],[229,270,12],[257,236,7]]) {
      draw('M' + (x + r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 -.01 0', '#bcffff1f', '#e6fff3a1', 1.4)
      dot(x - r * .46, y - r * .52, r * .33, r * .16, '#efffff', -.53)
      dot(x + r * .33, y + r * .58, r * .31, r * .13, '#a5ffff', -.55)
    }
  }
  blueWater()
  reef()
  star()
  c.save()
  c.translate(640, 180)
  c.rotate(-.22)
  c.translate(-640, -180)
  butterflyfish()
  c.restore()
  bubbles()
  leaves(726, 587, 154, '#179393', '#121643')
  leaves(514, 602, 116, '#089aa5', '#0c1439')
  leaves(82, 620, 224, '#0a938c', '#0b1233')
  leaves(909, 637, 224, '#127685', '#0b1233')
  branch(402, 613, 69, .2, 5, '#65214b', '#f25762')
  branch(606, 600, 59, -.32, 5, '#ac3a70', '#ffae50')
  return print
}
