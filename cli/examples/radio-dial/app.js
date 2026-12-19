const $ = id => document.getElementById(id)
const seek = { from: 90, to: 106, start: 0, duration: 800 }
const time = $('time')
const cut = $('cut')
const play = $('play')
const radio = document.querySelector('[data-scene]')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const x = frequency => 130 + (frequency - 88) * 27
const mhz = f => Number(f.toFixed(1)) + '\u00a0MHz'
let move, animation, paused

$('from').textContent = seek.from
$('target').textContent = seek.to
$('duration').textContent = seek.duration
$('span').textContent = mhz(seek.to - seek.from)
$('pace').textContent = mhz((seek.to - seek.from) * 100 / seek.duration)

for (let i = 0; i <= 80; i++) {
  const tick = x(88 + i / 4)
  const major = i % 8 === 0
  const height = major ? 30 : i % 4 === 0 ? 20 : 10
  const label = major ? '<text x="' + tick + '" y="193">' + (88 + i / 4) + '</text>' : ''
  $('scale').insertAdjacentHTML('beforeend', '<rect x="' + (tick - 1) + '" y="' + (155 - height) + '" width="2.5" height="' + height + '"/>' + label)
}

function draw() {
  const now = +time.value
  const frequency = position(now < move.start ? seek : move, now)
  $('needle').setAttribute('transform', 'translate(' + x(frequency) + ')')
  $('hand').setAttribute('transform', 'rotate(' + (frequency - 98) * 13 + ')')
  $('fm').textContent = Number(frequency.toFixed(1)) + ' FM'
  $('gap').style.visibility = now === move.start ? 'visible' : 'hidden'
  $('prior').style.visibility = now < move.start ? 'hidden' : 'visible'
  $('stamp').textContent = now + ' ms'
  time.setAttribute('aria-valuetext', now + ' milliseconds, needle at ' + mhz(frequency))
  radio.setAttribute('aria-label', 'Radio needle at ' + mhz(frequency) + '. ' + $('why').textContent)
}

function configure(live, atTap = false) {
  stop()
  const at = +cut.value
  const before = position(seek, at)
  move = redirect(seek, at, 92, live)
  $('old').setAttribute('aria-pressed', !live)
  $('live').setAttribute('aria-pressed', live)
  $('delay').textContent = $('moment').textContent = at + ' ms'
  cut.setAttribute('aria-valuetext', at + ' milliseconds')
  $('prior').setAttribute('transform', 'translate(' + x(before) + ')')
  $('gap').setAttribute('d', 'M' + x(before) + ' 112 H' + x(move.from))
  $('jump').textContent = mhz(Math.abs(move.from - before)) + ' jump'
  const reason = live ? 'The new move starts there.' : 'The new move starts at the old target of ' + mhz(move.from) + '.'
  $('why').textContent = 'At the tap, the needle has reached ' + mhz(before) + '. ' + reason
  time.max = at + move.duration
  if (atTap) time.value = at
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
    time.value = +time.value >= +time.max ? 0 : +time.value + 50
    return draw()
  }
  const offset = paused ? +time.value : 0
  const start = performance.now()
  play.textContent = 'Pause'
  function tick(stamp) {
    time.value = offset + (stamp - start) / 2
    draw()
    if (+time.value >= +time.max) return stop()
    animation = requestAnimationFrame(tick)
  }
  animation = requestAnimationFrame(tick)
}

$('old').onclick = () => configure(false, true)
$('live').onclick = () => configure(true, true)
$('tap').onclick = cut.oninput = () => configure($('live').getAttribute('aria-pressed') === 'true', true)
time.oninput = () => { stop(true); draw() }
play.onclick = replay
reduced.onchange = () => stop(true)
document.onvisibilitychange = () => { if (document.hidden && animation) stop(true) }
configure(false)
