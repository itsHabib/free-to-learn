const $ = (id) => document.getElementById(id)
const scene = document.querySelector('[data-scene]')
const time = $('time')
const tap = $('tap')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let saved = false
let pending = false
let paused = false
let frame = null

// Fixed patterns keep each replay identical.
for (let i = 0; i < 51; i++) {
  $('fireflies').insertAdjacentHTML(
    'beforeend',
    '<circle cx="' +
      ((i * 131) % 795) +
      '" cy="' +
      ((i * 73) % 209) +
      '" r="' +
      (1 + (i % 3) * 0.8) +
      '" fill="#ffe8a1" opacity=".68"/>',
  )
}
for (let i = 0; i < 28; i++) {
  $('pine').insertAdjacentHTML(
    'beforeend',
    '<use href="#tree" color="#50305f" transform="translate(' +
      30 * i +
      ' ' +
      (320 + ((i * 47) % 50)) +
      ') scale(' +
      (0.37 + ((i * 13) % 9) / 17) +
      ')"/>',
  )
}

function place(id, point) {
  $(id).setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')')
}
place('lamp', { x: feet(crossing, null).x, y: 0 })
place('ground', { x: feet(landing, null).x, y: 0 })
$('limit').textContent = bufferMs

function timing(when) {
  if (when === landing) return 'On landing'
  return Math.abs(when - landing) + ' ms ' + (when < landing ? 'early' : 'late')
}

function draw() {
  const now = +time.value
  const press = pending ? null : +tap.value
  const { jump, caught } = attempt(press, saved)
  const point = feet(now, jump)
  const lit = now >= crossing && caught
  $('preview').hidden = pending || now >= crossing
  place('panda', point)
  place('press', feet(+tap.value, null))
  $('press').style.visibility = !pending && now >= press ? 'visible' : 'hidden'
  $('shade').setAttribute('cx', point.x)
  $('shade').setAttribute('opacity', 0.15 + (point.y - 140) / 450)
  $('shine').style.visibility = lit ? 'visible' : 'hidden'
  $('silkLamp').style.visibility = lit ? 'hidden' : 'visible'
  const marks = []
  for (let t = 0; t <= now; t += 10) {
    const p = feet(t, jump)
    marks.push(p.x + ' ' + (p.y - 10))
  }
  $('trail').setAttribute('d', 'M' + marks.join('L'))
  $('shadowPath').setAttribute('d', $('trail').getAttribute('d'))
  $('clock').textContent = now + ' ms'
  time.setAttribute('aria-valuetext', now + ' milliseconds')
  const pose = point.y === 362 ? 'on the path' : now < landing ? 'falling' : 'jumping'
  scene.setAttribute(
    'aria-label',
    'At ' +
      now +
      ' milliseconds the panda is ' +
      pose +
      (now >= crossing ? (lit ? ' and caught the lantern.' : ' and missed the lantern.') : '.'),
  )
}

function describe() {
  const when = +tap.value
  const { jump, caught } = attempt(when, saved)
  $('save').setAttribute('aria-pressed', saved)
  $('discard').setAttribute('aria-pressed', !saved)
  $('offset').textContent = pending ? 'Waiting' : timing(when)
  tap.setAttribute('aria-valuetext', pending ? 'Move to set a tap' : timing(when))
  if (pending) {
    $('outcome').textContent = 'Aim for 1,000 ms'
    $('reason').textContent = 'Press Jump near the triangle. The lantern is 300 ms farther on.'
    return
  }
  $('outcome').textContent = caught ? 'Lantern caught' : 'Lantern missed'
  let reason
  if (jump === null) {
    reason = saved
      ? 'The tap expires after ' + bufferMs + ' ms, before the panda lands.'
      : 'The panda was still falling. Ground only ignored your tap.'
  } else if (when < landing) {
    reason = 'The game kept the tap for ' + (landing - when) + ' ms and jumped on landing.'
  } else if (caught) {
    reason = 'The panda jumped at ' + jump + ' ms, with time to reach the lantern.'
  } else {
    reason = 'The jump at ' + jump + ' ms comes too late to reach the lantern at 1,300 ms.'
  }
  $('reason').textContent = 'Tap at ' + when + ' ms. ' + reason
}

function stop(ready = false) {
  cancelAnimationFrame(frame)
  frame = null
  $('jump').disabled = false
  if (pending && +time.value === +time.max) {
    $('outcome').textContent = 'No jump recorded'
    $('reason').textContent = 'Try a new drop or move the clock back and press Jump.'
  }
  paused = ready && +time.value < +time.max
  $('replay').textContent = motion.matches ? 'Step' : paused ? 'Resume' : 'Replay'
  $('hint').textContent = motion.matches
    ? 'New drop resets the clock. Step by 100 ms or move the clock, then press Jump.'
    : 'New drop starts a slow run. Tap Jump or press J near the triangle. Replay keeps your timing.'
}

function play() {
  if (frame !== null) return stop(true)
  if (motion.matches) {
    time.value = +time.value === +time.max ? 0 : +time.value + 100
    if (pending) describe()
    stop()
    return draw()
  }
  if (pending) describe()
  const start = performance.now()
  const from = paused ? +time.value : 0
  $('replay').textContent = 'Pause'
  $('jump').disabled = !pending
  function tick(stamp) {
    time.value = from + Math.max(0, stamp - start) / 2
    draw()
    if (+time.value >= +time.max) return stop()
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

function compare(save, useTap = false) {
  if (useTap) pending = false
  saved = save
  if (useTap || (!pending && +time.value === +time.max)) time.value = crossing
  stop(pending || +time.value < crossing)
  describe()
  draw()
}

function jumpNow() {
  if (!pending && frame !== null) return
  tap.value = time.value
  pending = false
  $('jump').disabled = frame !== null
  describe()
  if (frame === null) {
    time.value = crossing
    stop()
  }
  draw()
}

$('discard').onclick = () => compare(false)
$('save').onclick = () => compare(true)
$('start').onclick = () => {
  pending = true
  time.value = 0
  stop()
  describe()
  draw()
  if (!motion.matches) play()
}
$('jump').onclick = jumpNow
document.addEventListener('keydown', (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key.toLowerCase() === 'j') jumpNow()
})
tap.oninput = () => compare(saved, true)
time.oninput = () => {
  if (pending) describe()
  stop(true)
  draw()
}
$('replay').onclick = play
motion.onchange = () => stop(true)
function pausePlayback() {
  if (frame !== null) stop(true)
}
window.addEventListener('blur', pausePlayback)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pausePlayback()
})
compare(false)
