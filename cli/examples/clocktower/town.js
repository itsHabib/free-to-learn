// Repeat the masonry, stars and dial markings without outside images.
function add(group, element, attributes) {
  const node = document.createElementNS(group.namespaceURI, element)
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
  group.append(node)
  return node
}

function clockMarks() {
  const hours = document.querySelector('#hours')
  const minutes = document.querySelector('#minutes')
  for (let i = 0; i < 60; i++) {
    const hour = i % 5 === 0
    add(minutes, 'path', {
      d: hour ? 'M0-94V-84' : 'M0-92V-87',
      transform: 'rotate(' + i * 6 + ')',
      stroke: '#6e3240', 'stroke-width': hour ? 4 : 2
    })
  }
  for (let i = 1; i <= 12; i++) {
    const angle = Math.PI * i / 6
    const numeral = add(hours, 'text', {
      x: Math.sin(angle) * 71, y: 7 - Math.cos(angle) * 71,
      'text-anchor': 'middle', fill: '#562235',
      'font-size': 20, 'font-family': 'Georgia, serif', 'font-weight': 'bold'
    })
    numeral.textContent = i
  }
}

function skyline() {
  let seed = 10
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const sky = document.querySelector('#stars')
  for (let i = 0; i < 135; i++) {
    const x = random() * 800
    const y = random() * 220
    if (Math.hypot(x - 633, y - 103) < 50) continue
    add(sky, 'circle', { cx: x, cy: y, r: .5 + random(), fill: '#ffe7b7' })
    if (i % 11 === 0) add(sky, 'path', {
      d: 'M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8',
      transform: 'translate(' + x + ' ' + y + ')', fill: '#fff7bc'
    })
  }

  function houses(layer, width, top, color, trim) {
    const parent = document.querySelector(layer)
    for (let x = -15; x < 800; x += width) {
      const y = top + random() * 84
      const house = add(parent, 'g', { transform: 'translate(' + x + ' ' + y + ')' })
      const ridge = -(random() + .45) * width
      add(house, 'rect', { width: width + 1, height: 250, fill: color })
      add(house, 'path', { d: 'M0 0L' + width / 2 + ' ' + ridge + 'L' + width + ' 0Z', fill: trim })
      add(house, 'path', { d: 'M0 1L' + width / 2 + ' ' + ridge, stroke: '#ee9687', 'stroke-width': 2 })
      lights(house, width)
    }
  }

  function lights(house, w) {
    for (let i = 0; i < 18; i++) {
      if (random() > .78) continue
      add(house, 'rect', {
        x: w * (.14 + .28 * (i % 3)), y: w * (.18 + .46 * Math.floor(i / 3)),
        width: w * .14, height: w * .24, rx: 2,
        fill: random() > .48 ? '#ffd175' : '#b66d92'
      })
    }
  }
  houses('#far', 36, 292, '#573972', '#44346a')
  houses('#near', 56, 346, '#292457', '#1d1a43')
}

skyline()
clockMarks()
