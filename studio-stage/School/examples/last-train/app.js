const $ = id => document.getElementById(id)
const time = $('time')
const play = $('play')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const seconds = ms => (ms / 1000).toFixed(2) + ' s'
const percent = n => Number((100 * n).toFixed(1)) + '%'
const x = fraction => 204 + fraction * 522
let rate = 30
let byTime = false
let paused, animation
$('assumed').textContent = assumedRate
$('steps').textContent = assumedRate * duration / 1000

// A repeatable skyline keeps the scenery identical across comparisons.
let seed = 1889
function random() {
  seed = seed * 16807 % 2147483647
  return seed / 2147483647
}

function buildings(id, base, height, shade, light) {
  let spans = ''
  for (let left = -5; left < 800;) {
    const width = Math.round(20 + random() * 50)
    const top = Math.round(base - (0.4 + random() * 0.6) * height)
    spans += '<rect x="' + left + '" y="' + top + '" width="' + width + '" height="' + (500 - top) + '"/>'
    spans += '<rect x="' + (left + 4) + '" y="' + (top - 7) + '" width="' + (width / 2) + '" height="10"/>'
    spans += windows(left, top, width, base, light)
    left += width - 1
  }
  $(id).setAttribute('fill', shade)
  $(id).innerHTML = spans
}

function windows(left, top, width, base, color) {
  let lights = ''
  for (let row = top + 7; row < base; row += 12) {
    for (let column = left + 6; column < left + width - 5; column += 10) {
      if (random() < 0.33) lights += '<rect x="' + column + '" y="' + row + '" width="5" height="4" fill="' + color + '"/>'
    }
  }
  return lights
}

$('stars').innerHTML = Array.from({ length: 80 }, () =>
  '<circle cx="' + random() * 800 + '" cy="' + random() * 142 + '" r="' + (random() + 0.5) + '"/>'
).join('')
buildings('far', 330, 123, '#654075', '#ec8991')
buildings('middle', 372, 144, '#392b60', '#ffb083')
buildings('near', 471, 148, '#261d43', '#ca6784')

function draw() {
  const now = +time.value
  const { marker, train, frames, timestamp } = preview(now, rate, $('stall').checked, byTime)
  $('train').setAttribute('transform', 'translate(' + x(train) + ' 343)')
  $('marker').setAttribute('transform', 'translate(' + x(marker) + ')')
  $('stamp').textContent = $('clock').textContent = seconds(now)
  $('position').textContent = percent(train) + ' of the trip'
  const detail = 'Marker at ' + percent(marker) + '. ' + frames + ' frames drawn. Last frame at ' + seconds(timestamp) + '.'
  $('count').textContent = detail
  time.setAttribute('aria-valuetext', seconds(now) + ', train at ' + percent(train))
  document.querySelector('[data-scene]').setAttribute('aria-label', 'Train at ' + percent(train) + '. ' + detail)
}

function configure(clock, fps) {
  stop()
  byTime = clock
  rate = fps
  $('frames').setAttribute('aria-pressed', !byTime)
  $('elapsed').setAttribute('aria-pressed', byTime)
  for (const button of document.querySelectorAll('[data-rate]')) {
    button.setAttribute('aria-pressed', +button.dataset.rate === rate)
  }
  draw()
}

function stop(resume = false) {
  cancelAnimationFrame(animation)
  animation = null
  paused = resume && +time.value < +time.max
  play.textContent = reduced.matches ? 'Step' : paused ? 'Resume' : 'Replay'
  $('count').parentElement.setAttribute('aria-live', 'polite')
}

function replay() {
  if (animation) return stop(true)
  if (reduced.matches) {
    time.value = +time.value >= +time.max ? 0 : +time.value + 100
    return draw()
  }
  const offset = paused ? +time.value : 0
  const start = performance.now()
  play.textContent = 'Pause'
  $('count').parentElement.setAttribute('aria-live', 'off')
  function tick(stamp) {
    time.value = offset + stamp - start
    draw()
    if (+time.value >= +time.max) return stop()
    animation = requestAnimationFrame(tick)
  }
  animation = requestAnimationFrame(tick)
}

for (const button of document.querySelectorAll('[data-rate]')) {
  button.onclick = () => configure(byTime, +button.dataset.rate)
}
$('frames').onclick = () => configure(false, rate)
$('elapsed').onclick = () => configure(true, rate)
$('stall').onchange = () => configure(byTime, rate)
time.oninput = () => { stop(true); draw() }
play.onclick = replay
reduced.onchange = () => stop(true)
document.onvisibilitychange = () => { if (document.hidden && animation) stop(true) }
configure(false, 30)
