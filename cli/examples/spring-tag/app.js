const $ = id => document.getElementById(id)
const time = $('time')
const play = $('play')
const drag = $('drag')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const seconds = frame => (frame / ticksPerSecond).toFixed(3) + ' s'
let frames, animation, paused

$('tolerance').textContent = tolerance
$('speedLimit').textContent = speedLimit
const teeth = Array.from({ length: 40 }, (_, i) => {
  const r = i % 2 === 0 ? 99 : 86
  const angle = Math.PI * i / 20
  return [r * Math.cos(angle), r * Math.sin(angle)].join(',')
})
for (const id of ['shadow', 'badge']) $(id).setAttribute('d', 'M' + teeth.join('L') + 'Z')

function describe(offset) {
  return Math.abs(offset).toFixed(1) + ' px ' + (offset > 0 ? 'below' : 'above')
}

function draw() {
  const now = +time.value
  const { offset } = frames[Math.min(now, frames.length - 1)]
  const status = now >= frames.length - 1 ? 'Stopped' : now === 0 ? 'Released' : 'Moving'
  $('tag').setAttribute('transform', 'translate(649 ' + (235 + offset) + ')')
  $('clock').textContent = seconds(now)
  $('current').textContent = status + ' · ' + describe(offset) + ' the target'
  time.setAttribute('aria-valuetext', seconds(now) + ', ' + $('current').textContent)
  document.querySelector('[data-scene]').setAttribute('aria-label', 'Sale tag on a red shoe. ' + $('current').textContent)
}

function configure(both) {
  stop()
  $('both').setAttribute('aria-pressed', both)
  $('speed').setAttribute('aria-pressed', !both)
  $('amount').textContent = drag.value
  frames = release(+drag.value, both)
  const { offset, velocity } = frames.at(-1)
  $('when').textContent = 'Stop decision at ' + seconds(frames.length - 1)
  $('distance').textContent = describe(offset)
  const reason = Math.abs(offset) > tolerance
    ? 'The tag slows as it turns. It still misses the target by more than ' + tolerance + '\u00a0px.'
    : 'The tag is within ' + tolerance + ' px of the target.'
  $('reason').textContent = 'Speed has fallen to ' + Math.abs(velocity).toFixed(1) + ' px/s. ' + reason
  draw()
}

function stop(resume = false) {
  cancelAnimationFrame(animation)
  animation = null
  paused = resume && +time.value < +time.max
  play.textContent = reduced.matches ? 'Step' : paused ? 'Resume' : 'Replay'
}

function replay() {
  if (animation) return stop(true)
  if (reduced.matches) {
    time.value = +time.value >= +time.max ? 0 : +time.value + 1
    return draw()
  }
  const offset = paused ? +time.value : 0
  const start = performance.now()
  play.textContent = 'Pause'
  function tick(stamp) {
    time.value = offset + (stamp - start) * ticksPerSecond / 2000
    draw()
    if (+time.value >= +time.max) return stop()
    animation = requestAnimationFrame(tick)
  }
  animation = requestAnimationFrame(tick)
}

$('speed').onclick = () => configure(false)
$('both').onclick = () => configure(true)
drag.oninput = () => configure($('both').getAttribute('aria-pressed') === 'true')
$('inspect').onclick = () => { stop(true); time.value = frames.length - 1; draw() }
time.oninput = () => { stop(true); draw() }
play.onclick = replay
reduced.onchange = () => stop(true)
document.onvisibilitychange = () => { if (document.hidden && animation) stop(true) }
configure(false)
