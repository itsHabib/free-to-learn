const stage = document.querySelector('[data-scene]')
const sticker = document.querySelector('#sticker')
const any = document.querySelector('#any')
const fix = document.querySelector('[data-fix]')
const home = { x: 480, y: 328, angle: 0 }
const zero = { x: 0, y: 0 }
let pose = home
let guarded = false
let pointer = null
let last

function gesture(origin, start) {
  return { origin, press: begin(start), ratio: 960 / stage.getBoundingClientRect().width, cancelled: false }
}

function result(gesture, action) {
  const { origin, press, ratio } = gesture
  if (action === 'tap') return { ...origin, angle: (origin.angle + 90) % 360 }
  if (action === 'cancel') return origin
  return {
    x: Math.max(236, Math.min(724, origin.x + press.dx * ratio)),
    y: Math.max(244, Math.min(394, origin.y + press.dy * ratio)),
    angle: origin.angle
  }
}

function place({ x, y, angle }) {
  sticker.style.left = (x / 960 * 100) + '%'
  sticker.style.top = (y / 600 * 100) + '%'
  sticker.firstElementChild.style.transform = 'rotate(' + angle + 'deg)'
}

function explain(action, distance) {
  if (action === 'cancel') return 'The gesture ended early. The sticker kept its starting position and angle.'
  if (distance === 0) return 'The pointer stayed still, so releasing it turned the sticker.'
  if (!guarded) return 'Any movement starts a drag, even during a tap. The sticker keeps its angle.'
  if (action === 'tap') return 'The pointer stayed within ' + dragDistance + ' px of the start. The sticker turned 90°.'
  return 'The pointer reached the ' + dragDistance + ' px limit. Coming back cannot turn this drag into a tap.'
}

// Keep the original pose so the same gesture can be reinterpreted either way.
function show() {
  const { press, cancelled } = last
  const action = decide(press, guarded, cancelled)
  pose = result(last, action)
  place(pose)
  any.setAttribute('aria-pressed', !guarded)
  fix.setAttribute('aria-pressed', guarded)
  const labels = { tap: 'Tap', drag: 'Drag', cancel: 'Cancelled' }
  const far = Number(press.farthest.toFixed(2))
  document.querySelector('#action').textContent = labels[action] + ' · ' + far + ' px'
  document.querySelector('#why').textContent = explain(action, press.farthest)
  const shift = Math.hypot(pose.x - last.origin.x, pose.y - last.origin.y) / last.ratio
  document.querySelector('#pose').textContent = 'Angle ' + pose.angle + '° · Moved ' + Number(shift.toFixed(1)) + ' px'
}

function trace(origin, points, cancelled = false) {
  if (pointer !== null) return
  last = gesture(origin, zero)
  last.press = points.reduce(move, last.press)
  last.cancelled = cancelled
  show()
}

function position(event) {
  return { x: event.clientX, y: event.clientY }
}

sticker.onpointerdown = event => {
  if (pointer !== null || event.button !== 0 || !event.isPrimary) return
  sticker.setPointerCapture(event.pointerId)
  pointer = event.pointerId
  last = gesture(pose, position(event))
  sticker.classList.add('active')
}
sticker.onpointermove = event => {
  if (event.pointerId !== pointer) return
  last.press = move(last.press, position(event))
  if (decide(last.press, guarded) === 'drag') place(result(last, 'drag'))
}
function finish(cancelled) {
  if (pointer === null) return
  const id = pointer
  pointer = null
  if (sticker.hasPointerCapture(id)) sticker.releasePointerCapture(id)
  sticker.classList.remove('active')
  last.cancelled = cancelled
  show()
}
sticker.onpointerup = event => {
  if (event.pointerId !== pointer) return
  last.press = move(last.press, position(event))
  finish(false)
}
sticker.onpointercancel = sticker.onlostpointercapture = event => {
  if (event.pointerId === pointer) finish(true)
}
window.addEventListener('blur', () => finish(true))
window.addEventListener('keydown', event => {
  if (event.key === 'Escape') finish(true)
})

// Native buttons produce a zero-detail click for a keyboard activation.
sticker.onclick = event => { if (event.detail === 0) trace(pose, []) }
const arrows = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowDown: [0, 16], ArrowUp: [0, -16] }
function nudge(direction) {
  const [x, y] = arrows[direction]
  trace(pose, [{ x, y }])
}
sticker.onkeydown = event => {
  if (!arrows[event.key]) return
  event.preventDefault()
  nudge(event.key)
}
document.querySelectorAll('[data-direction]').forEach(button => {
  button.onclick = () => nudge(button.dataset.direction)
})

function choose(sample) {
  const slide = { x: 32, y: 0 }
  const paths = { wobble: [{ x: 3, y: 4 }], slide: [slide], return: [slide, zero], cancel: [slide] }
  trace(home, paths[sample], sample === 'cancel')
}
document.querySelectorAll('[data-test]').forEach(button => button.onclick = () => choose(button.dataset.test))
function compare(useDistance) {
  if (pointer !== null) return
  guarded = useDistance
  show()
}
any.onclick = () => compare(false)
fix.onclick = () => compare(true)
document.querySelector('.limit').textContent = dragDistance
choose('wobble')
