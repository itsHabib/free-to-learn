const $ = (id) => document.getElementById(id)
const sky = $('sky')
const frame = $('frame')
const climb = $('climb')
const route = $('route')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const lengths = document.querySelectorAll('[data-moves]')
let path = false
let moves = 4
let timer = null

for (let i = 0; i < 182; i++) {
  const x = (i * 197 + i * i * 17) % 797
  const y = (i * i * 31 + i * 13) % 442
  $('specks').insertAdjacentHTML(
    'beforeend',
    '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (0.8 + (i % 4) * 0.44) +
      '" fill="#d7cbff" opacity="' +
      (0.2 + (i % 5) / 7) +
      '"/>',
  )
}

function explain(count, other, complete) {
  if (!complete) return 'Slide Move to see which rings the rocket reaches next.'
  const skipped = Math.abs(count - other)
  if (skipped) {
    const stars = skipped === 1 ? 'one star' : skipped + ' stars'
    return path
      ? 'Testing each whole move catches ' + stars + ' between dots.'
      : 'Only stars with a white dot inside their ring count here. Look at the gaps.'
  }
  if (count === 3) return 'All three rings contain dots. Both rules catch every star.'
  return (
    'Both rules agree. The rocket’s path misses ' +
    (3 - count) +
    (count === 2 ? ' ring.' : ' rings.') +
    ' Try another climb.'
  )
}

function draw() {
  const current = +frame.value
  const stars = routes[+route.value]
  const rise = +climb.value
  const { dots, catches, count } = flight(stars, moves, rise, path, current)
  const other = flight(stars, moves, rise, !path, current)
  const end = dots.at(-1)
  const worked = path && current >= 1 && stars === routes[0] && moves === 4 && rise === 240
  $('halfway').setAttribute('visibility', worked ? 'visible' : 'hidden')
  if (worked) {
    const point = closest(dots[0], dots[1], stars[0], true)
    $('halfway').setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')')
  }
  const angle = (-Math.atan2(rise, 640) * 180) / Math.PI
  $('line').setAttribute('d', 'M80 352L' + end.x + ' ' + end.y)
  $('line').setAttribute('stroke', path ? '#6afedb' : '#c9b4f6')
  $('line').setAttribute('stroke-width', path ? '6' : '3')
  $('line').setAttribute('stroke-dasharray', path ? 'none' : '8 8')
  const placement = 'translate(' + end.x + ' ' + end.y + ') rotate(' + angle + ') scale(.88)'
  $('ship').setAttribute('transform', placement)
  $('flame').setAttribute('transform', placement)
  $('stars').innerHTML = stars
    .map((star, index) => {
      const icon = catches[index] === -1 ? 'uncaught' : 'caught'
      return '<use href="#' + icon + '" x="' + star.x + '" y="' + star.y + '"/>'
    })
    .join('')
  $('dots').innerHTML = dots
    .map(
      (p) =>
        '<circle cx="' +
        p.x +
        '" cy="' +
        p.y +
        '" r="8" fill="white" stroke="#171540" stroke-width="3"/>',
    )
    .join('')
  $('step').textContent = current + ' / ' + moves
  $('rise').textContent = rise + ' units'
  frame.setAttribute('aria-valuetext', current + ' of ' + moves + ' moves')
  climb.setAttribute('aria-valuetext', rise + ' map units')
  $('count').textContent = count + ' of 3 stars'
  $('why').textContent = explain(count, other.count, current === moves)
  const positions = catches
    .map((at, i) => 'Star ' + (i + 1) + (at < 0 ? ' missed so far' : ' caught on move ' + at))
    .join('. ')
  sky.setAttribute(
    'aria-label',
    'Aim the rocket. Route ' +
      (+route.value + 1) +
      ', climb ' +
      rise +
      ', move ' +
      current +
      '. ' +
      positions +
      (worked ? '. The diamond marks the first catch halfway through move one.' : '.'),
  )
}

function stop() {
  clearTimeout(timer)
  timer = null
  const partway = +frame.value > 0 && +frame.value < moves
  $('play').textContent = motion.matches ? 'Step' : partway ? 'Resume' : 'Replay'
}

function replay() {
  if (timer !== null) return stop()
  if (motion.matches) {
    frame.value = +frame.value === moves ? 0 : +frame.value + 1
    return draw()
  }
  if (+frame.value === moves) frame.value = 0
  draw()
  $('play').textContent = 'Pause'
  function step() {
    frame.value = +frame.value + 1
    draw()
    if (+frame.value === moves) return stop()
    timer = setTimeout(step, 580)
  }
  timer = setTimeout(step, 580)
}

function compare(checkPath) {
  path = checkPath
  $('path').setAttribute('aria-pressed', path)
  $('end').setAttribute('aria-pressed', !path)
  stop()
  draw()
}

function finish() {
  frame.max = moves
  frame.value = moves
  stop()
  draw()
}

for (const button of lengths) {
  button.onclick = () => {
    moves = +button.dataset.moves
    for (const item of lengths) item.setAttribute('aria-pressed', button === item)
    finish()
  }
}
sky.onclick = (event) => {
  if (event.detail === 0) return replay()
  const area = sky.getBoundingClientRect()
  const x = ((event.clientX - area.left) * 800) / area.width
  const y = ((event.clientY - area.top) * 500) / area.height
  if (x <= 80) return
  // Extend the ray to the far edge. The slider limits and rounds the climb.
  climb.value = ((352 - y) * 640) / (x - 80)
  finish()
}
sky.onkeydown = (event) => {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
  event.preventDefault()
  climb.value = +climb.value + (event.key === 'ArrowUp' ? 5 : -5)
  finish()
}
$('path').onclick = () => compare(true)
$('end').onclick = () => compare(false)
$('play').onclick = replay
route.onchange = finish
climb.oninput = finish
frame.oninput = () => {
  stop()
  draw()
}
motion.onchange = stop
function pausePlayback() {
  if (timer !== null) stop()
}
window.addEventListener('blur', pausePlayback)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pausePlayback()
})
finish()
