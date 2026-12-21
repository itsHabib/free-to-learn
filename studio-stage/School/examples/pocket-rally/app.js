const $ = (id) => document.getElementById(id)
const board = document.querySelector('[data-scene]')
const mat = document.querySelector('.mat')
const width = $('width')
const offset = $('offset')
const lanes = ['left', 'middle', 'right']
const gates = [
  { from: 1, to: 2 },
  { from: 2, to: 1 },
  { from: 1, to: 0 },
  { from: 0, to: 1 },
  { from: 1, to: 2 },
]
const taps = gates.map(() => null)
let round = 0
let protect = false
let requested = 480

for (let i = 0; i < 78; i++) {
  $('stones').insertAdjacentHTML(
    'beforeend',
    '<path d="M' +
      ((i * 71) % 800) +
      ' ' +
      (200 + ((i * 121) % 300)) +
      'l-6 3h18l-3 -5Z" fill="' +
      (i % 2 ? '#ffb243' : '#b53e2d') +
      '"/>',
  )
}
$('minimum').textContent = minimum
$('low').textContent = -minimum / 2
$('high').textContent = minimum / 2

function explain(gate, tap, size, result) {
  const goal = lanes[gate.to]
  const from = lanes[gate.from]
  $('brief').textContent =
    'Start in the ' +
    from +
    ' lane. Aim for the ' +
    goal +
    ' lane. Each tap retries this gate. Focus an arrow to steer with the left and right keys.'
  $('track').setAttribute(
    'aria-label',
    'Car in the ' + lanes[result.lane] + ' lane. Striped gate in the ' + goal + ' lane.',
  )
  $('result').textContent = size + ' px buttons'
  if (!tap) {
    $('why').textContent =
      'Choose an arrow to drive from the ' + from + ' lane into the ' + goal + ' lane.'
    return
  }
  if (tap.x === size / 2 && tap.y === 0) {
    $('why').textContent =
      'Missed the button. The right edge at ' +
      size / 2 +
      ' px counts as outside. Try the left edge at −' +
      size / 2 +
      ' px.'
    return
  }
  if (!result.hit) {
    $('why').textContent =
      'Missed the button. The square reaches ' +
      size / 2 +
      ' px from its centre. The car stays in the ' +
      from +
      ' lane.'
    return
  }
  $('why').textContent = result.through
    ? 'Through the gate. The tap landed inside the square and moved the car into the ' +
      goal +
      ' lane.'
    : 'The tap hit the wrong arrow. Try the other one to reach the ' + goal + ' lane.'
}

function mark(tap) {
  $('cross').hidden = !tap
  offset.disabled = !tap
  if (!tap) {
    offset.value = 0
    $('distance').textContent = 'No tap'
    offset.removeAttribute('aria-valuetext')
    return
  }
  const arrow = tap.direction > 0 ? $('right') : $('left')
  const button = arrow.getBoundingClientRect()
  const track = board.getBoundingClientRect()
  const x = button.left - track.left + button.width / 2 + tap.x
  const y = button.top - track.top + button.height / 2 + tap.y
  $('cross').style.left = x + 'px'
  $('cross').style.top = y + 'px'
  offset.value = Math.round(tap.x)
  const vertical = Math.round(Math.abs(tap.y))
  const extra = vertical ? ', ' + vertical + (tap.y > 0 ? ' down' : ' up') : ''
  $('distance').textContent = Number(tap.x.toFixed(1)) + ' px' + extra
  offset.setAttribute('aria-valuetext', $('distance').textContent)
}

function draw() {
  // Use the space the browser actually gives the game.
  const room = Math.floor(mat.getBoundingClientRect().width)
  if (!room) return
  width.max = Math.min(700, room)
  width.min = Math.min(260, room)
  width.value = Math.min(requested, room)
  const available = +width.value
  board.style.width = available + 'px'
  const size = buttonSize(available, protect)
  board.style.setProperty('--size', size + 'px')
  $('measure').textContent = available + ' px'
  width.setAttribute('aria-valuetext', available + ' pixels')
  $('floor').setAttribute('aria-pressed', protect)
  $('scale').setAttribute('aria-pressed', !protect)
  $('round').textContent = 'Gate ' + (round + 1) + ' / ' + gates.length
  $('back').disabled = round === 0
  $('next').disabled = round === gates.length - 1
  const gate = gates[round]
  const tap = taps[round]
  const result = steer(gate, tap, size)
  $('gate').setAttribute('transform', 'translate(' + (400 + (gate.to - 1) * 86) + ' 290)')
  $('car').setAttribute('transform', 'translate(' + (400 + (result.lane - 1) * 124) + ' 360)')
  mark(tap)
  explain(gate, tap, size, result)
}

function drive(direction, x = 0, y = 0) {
  taps[round] = { direction, x, y }
  draw()
}

// A browser can move a touch click onto a nearby button. Keep the location
// from release, but wait for a click so a cancelled touch never steers.
let release = null
board.onpointerdown = board.onpointercancel = () => {
  release = null
}
board.onpointerup = (event) => {
  if (event.isPrimary) release = { x: event.clientX, y: event.clientY }
}

board.addEventListener('click', (event) => {
  const point = release ?? { x: event.clientX, y: event.clientY }
  release = null
  for (const direction of [-1, 1]) {
    const arrow = direction < 0 ? $('left') : $('right')
    if (!event.detail && event.target === arrow) return drive(direction)
    const box = arrow.getBoundingClientRect()
    const x = point.x - box.left - box.width / 2
    const y = point.y - box.top - box.height / 2
    if (Math.max(Math.abs(x), Math.abs(y)) <= 30) return drive(direction, x, y)
  }
})
board.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  drive(event.key === 'ArrowLeft' ? -1 : 1)
})

function first() {
  round = 0
  requested = 480
  drive(1, 21, 0)
}

width.oninput = () => {
  requested = +width.value
  draw()
}
offset.oninput = () => drive(taps[round].direction, +offset.value, 0)
$('scale').onclick = () => {
  protect = false
  draw()
}
$('floor').onclick = () => {
  protect = true
  draw()
}
$('next').onclick = () => {
  round++
  draw()
}
$('back').onclick = () => {
  round--
  draw()
}
$('reset').onclick = first
new ResizeObserver(draw).observe(mat)
first()
