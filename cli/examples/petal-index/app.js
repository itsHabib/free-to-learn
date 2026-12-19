const $ = id => document.getElementById(id)
const play = $('play')
const time = $('time')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const names = ['Iris', 'Daisy', 'Poppy']
const layout = ids => ids.map((id, slot) => ({ id, x: 140 + 260 * slot }))
const first = layout(names)
let chosen = 'Poppy'
let byFlower = false
let moves, paused, animation

$('daisyHead').innerHTML = Array.from({ length: 18 }, (_, i) =>
  '<use href="#daisyPetal" transform="rotate(' + i * 20 + ')"/>'
).join('') + '<circle r="15" fill="#e4a12d" stroke="#98541d" stroke-width="3" stroke-dasharray="2 2"/>'

function draw() {
  const phase = +time.value / 100
  const centers = []
  for (const move of moves) {
    // At zero the list still has its original order. The next frame applies the edit.
    const origin = first.find(item => item.id === move.id)
    const point = phase === 0 ? { x: origin.x, y: 0 } : place(move, phase, chosen)
    const y = 250 + point.y
    $(move.id).setAttribute('transform', 'translate(' + point.x + ' ' + y + ')')
    if (move.id === chosen) $('pin').setAttribute('transform', 'translate(' + (point.x + 68) + ' ' + (y - 77) + ')')
    centers.push({ id: move.id, x: point.x, y: point.y })
  }
  $('percent').textContent = time.value + '%'
  const order = centers.sort((a,b) => a.x - b.x || a.y - b.y).map(item => item.id)
  const pinned = centers.find(item => item.id === chosen)
  const state = order.join(', ') + '. ' + chosen + ' ' + (pinned.y < 0 ? 'lifted above the row.' : 'in the row.')
  time.setAttribute('aria-valuetext', time.value + ' percent. ' + state)
  document.querySelector('[data-scene]').setAttribute('aria-label', 'From left to right, ' + state)
}

function configure(flower, id) {
  stop()
  chosen = id
  byFlower = flower
  const slot = names.indexOf(id) + 1
  const last = layout([id, ...names.filter(other => other !== id)])
  moves = matchLayouts(first, last, byFlower)
  $('prints').append($(id))
  $('slot').setAttribute('aria-pressed', !byFlower)
  $('flower').setAttribute('aria-pressed', byFlower)
  for (const button of document.querySelectorAll('[data-id]')) {
    button.setAttribute('aria-pressed', button.dataset.id === id)
  }
  $('route').textContent = id + ' · slot ' + slot + ' → 1'
  $('explain').textContent = explanation(slot)
  draw()
}

function explanation(slot) {
  if (slot === 1) return 'Iris is already first. Both rules leave every print in place.'
  if (!byFlower) return 'The first slot stays in place. Its picture changes to ' + chosen + ' on the first frame, so the print appears to jump.'
  return chosen + ' starts at its own old position. It rises above the other prints and slides left by ' + (slot === 3 ? 'two slots.' : 'one slot.')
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
    time.value = +time.value >= +time.max ? 0 : +time.value + 5
    return draw()
  }
  const offset = paused ? +time.value : 0
  let start
  play.textContent = 'Pause'
  function tick(stamp) {
    start ??= stamp
    time.value = offset + (stamp - start) / 16
    draw()
    if (+time.value >= +time.max) return stop()
    animation = requestAnimationFrame(tick)
  }
  animation = requestAnimationFrame(tick)
}

$('slot').onclick = () => configure(false, chosen)
$('flower').onclick = () => configure(true, chosen)
for (const button of document.querySelectorAll('[data-id]')) {
  button.onclick = () => configure(byFlower, button.dataset.id)
}
time.oninput = () => { stop(true); draw() }
play.onclick = replay
reduced.onchange = () => stop(true)
document.onvisibilitychange = () => { if (document.hidden && animation) stop(true) }
configure(false, chosen)
