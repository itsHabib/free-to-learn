const $ = (id) => document.getElementById(id)
const stage = $('stage')
const time = $('time')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let aim = { x: 44, y: 33 }
let pinned = false
let frame = null

function repeat(parent, count, shape) {
  for (let i = 0; i < count; i++) {
    $(parent).insertAdjacentHTML(
      'beforeend',
      '<g transform="rotate(' + (i * 360) / count + ')">' + shape + '</g>',
    )
  }
}
repeat('rays', 24, '<path d="M0 0L-43 -460H43Z" fill="#eaa24a" opacity=".14"/>')
repeat('facets', 8, '<path d="M0 0L-42 -170L0 -175L30 -172Z" fill="#ffe194" opacity=".35"/>')
repeat('leaves', 20, '<use href="#leaf"/>')
repeat(
  'burst',
  9,
  '<path d="M0 -44V-64" stroke-width="6"/><path d="M14 -40L18 -47" stroke-width="3"/>',
)

function horizontal(amount) {
  if (!amount) return '0 units'
  const unit = Math.abs(amount) === 1 ? ' unit' : ' units'
  return Math.abs(amount) + unit + (amount > 0 ? ' right' : ' left')
}

function draw() {
  const at = +time.value
  const award = points(aim.x, aim.y)
  const { world, board } = offsets(award, at, pinned)
  $('world').setAttribute('transform', 'translate(' + world + ' 0)')
  const plate = 'translate(' + (400 + board) + ' 0)'
  $('score').setAttribute('transform', plate)
  $('closeTip').setAttribute('transform', plate)
  $('mallet').setAttribute('transform', 'translate(' + (400 + aim.x) + ' ' + (282 + aim.y) + ')')
  $('handle').setAttribute('transform', 'rotate(' + (aim.x < 0 ? 51 : -51) + ')')
  $('burst').setAttribute('opacity', award === 0 ? 0 : Math.max(0, 1 - at / 130))
  $('points').textContent = award + ' pts'
  $('stamp').textContent = at + ' ms'
  time.setAttribute('aria-valuetext', at + ' milliseconds after impact')

  const up = aim.y ? Math.abs(aim.y) + (aim.y > 0 ? ' down' : ' up') : 'level'
  const hit = horizontal(aim.x) + ', ' + up
  const label = award ? award + ' points' : 'Missed the gong'
  stage.setAttribute(
    'aria-label',
    'Strike the gong. Mallet at ' +
      hit +
      '. ' +
      label +
      '. Gong shift ' +
      horizontal(world) +
      '. Score shift ' +
      horizontal(board) +
      '.',
  )
  if (frame === null) $('report').textContent = stage.getAttribute('aria-label')
  $('award').textContent = label
  $('strike').textContent = 'Hit at ' + hit + ' from centre.'
  $('gong').textContent = horizontal(world)
  $('shift').textContent = horizontal(board)
  if (!award) {
    $('reason').textContent = 'A miss gives no kick. Move the mallet closer to the centre.'
    return
  }
  if (!world) {
    $('reason').textContent =
      'The gong is centred here. Set After hit to 0 ms for the strongest kick.'
    return
  }
  $('reason').textContent = pinned
    ? 'Only the stage moves. The arrows stay lined up.'
    : 'The score moves with the stage, pulling its arrow away from the fixed one.'
}

function stop() {
  cancelAnimationFrame(frame)
  frame = null
  const middle = +time.value > 0 && +time.value < duration
  $('play').textContent = motion.matches ? 'Step' : middle ? 'Resume' : 'Replay'
  draw()
}

function replay() {
  if (frame !== null) return stop()
  const now = +time.value
  if (motion.matches) {
    time.value = now === duration ? 0 : now + 30
    return stop()
  }
  const from = now === duration ? 0 : now
  const start = performance.now()
  $('play').textContent = 'Pause'
  function tick(stamp) {
    time.value = from + Math.max(0, stamp - start) / 6
    if (+time.value >= duration) return stop()
    draw()
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

function strike(x, y) {
  aim = { x: Math.round(x), y: Math.round(y) }
  time.value = 0
  stop()
}

function layers(pin) {
  pinned = pin
  $('pin').setAttribute('aria-pressed', pin)
  $('all').setAttribute('aria-pressed', !pin)
  stop()
}

stage.addEventListener('click', (event) => {
  if (event.detail === 0) return strike(aim.x, aim.y)
  // Invert the movement as well as the scale so a tap hits the visible ring.
  const ring = $('face').getBoundingClientRect()
  const hit = hitPosition(ring, event.clientX, event.clientY)
  strike(hit.x, hit.y)
})
const directions = {
  ArrowLeft: [-10, 0],
  ArrowRight: [10, 0],
  ArrowUp: [0, -10],
  ArrowDown: [0, 10],
}
stage.addEventListener('keydown', (event) => {
  const move = directions[event.key]
  if (!move) return
  event.preventDefault()
  const limit = (value) => Math.max(-195, Math.min(195, value))
  strike(limit(aim.x + move[0]), limit(aim.y + move[1]))
})
$('pin').onclick = () => layers(true)
$('all').onclick = () => layers(false)
$('play').onclick = replay
$('impact').onclick = () => strike(44, 33)
time.oninput = stop
motion.onchange = stop
function pausePlayback() {
  if (frame !== null) stop()
}
window.addEventListener('blur', pausePlayback)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pausePlayback()
})
stop()
