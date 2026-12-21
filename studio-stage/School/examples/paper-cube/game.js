const byId = id => document.getElementById(id)
const nearOnTop = document.querySelector('[data-fix]')
nearOnTop.onclick = () => {
  const correct = nearOnTop.getAttribute('aria-pressed') !== 'true'
  nearOnTop.setAttribute('aria-pressed', String(correct))
  byId('layers').textContent = correct ? 'A near face covers a far face again.' : 'Far faces cover near ones where they overlap. Slide to 90° to see the change.'
  draw()
}
const stage = byId('stage')
const paper = byId('paper')
const fold = byId('fold')
const check = byId('check')
const feedback = byId('feedback')
const names = ['fish', 'daisy', 'cat', 'moon', 'berry', 'sun']
const puzzles = [
  ['sun', 'moon', 'The cat carries the moon over the sun like a lid.'],
  ['fish', 'cat', 'The fish and cat rise from opposite edges of the sun.'],
  ['daisy', 'berry', 'The daisy and berry stand up on opposite sides of the sun.'],
]

let round, turn, tilt, pick, checked, animation
const attempts = []

// Keep a stable name on each SVG group. Only its position and paint order change.
const faces = new Map()
for (const id of names) {
  const group = document.createElementNS(stage.namespaceURI, 'g')
  group.dataset.print = id
  group.innerHTML = `
    <use href="#${id}"/>
    <rect class="rim" width="100" height="100"/>
    <rect class="mark" x="4" y="4" width="92" height="92"/>`
  faces.set(id, group)
}

function draw() {
  const angle = fold.valueAsNumber
  byId('angle').value = angle + '°'
  fold.setAttribute('aria-valuetext', angle + ' degrees')
  const prints = projectPaper(angle, turn, tilt, nearOnTop.getAttribute("aria-pressed") === "true")
  for (const { id, matrix, area } of prints) {
    const face = faces.get(id)
    face.setAttribute('transform', 'matrix(' + matrix.join(' ') + ')')
    face.querySelector('.rim').style.fill = `rgb(34 26 68 / ${.19 * (1 - Math.abs(area))})`
    face.classList.toggle('chosen', id === pick)
    paper.append(face)
  }
  // SVG takes care of fitting this view and the pointer targets on every resize.
  const { x, y, width, height } = paper.getBBox()
  const gap = .065 * Math.max(width, height)
  stage.setAttribute('viewBox', [x-gap, y-gap, width+2*gap, height+2*gap].join(' '))

  byId('hint').textContent = width < 12 ? 'Edge on. Keep turning.' : 'Drag to turn'
  const view = byId('view')
  let description = angle === 0 ? 'Flat paper.' : 'Partly folded.'
  if (angle === 90) {
    const visible = prints.filter(face => nearOnTop.getAttribute("aria-pressed")==="true" ? face.area < -1e-8 : face.area > 1e-8).map(face => face.id)
    description = 'The cube shows ' + visible.join(', ') + '.'
  }
  if (view.textContent !== description) view.textContent = description
}

function choose(id) {
  if (!id) return
  if (id === puzzles[round][0]) {
    if (!pick) feedback.textContent = 'Pick one of the other five pictures.'
    return
  }
  cancelAnimationFrame(animation)
  pick = id
  checked = false
  for (const button of byId('picks').children) {
    button.setAttribute('aria-pressed', button.value === id)
  }
  check.disabled = false
  check.firstElementChild.textContent = 'Fold & check'
  feedback.textContent = 'You picked the ' + id + '.'
  if (fold.valueAsNumber < 90) feedback.textContent += ' Slide to 90° to check.'
  draw()
}

function start(index) {
  cancelAnimationFrame(animation)
  round = index
  turn = 26
  tilt = -29
  fold.value = 0
  pick = null
  checked = false
  const target = puzzles[round][0]
  byId('round').textContent = `Puzzle ${round+1} of ${puzzles.length}`
  byId('target').textContent = target
  byId('picks').innerHTML = names.filter(id => id !== target).map(id => `
    <button class="pick" value="${id}" aria-pressed="false">
      <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#${id}"/></svg>
      ${id[0].toUpperCase() + id.slice(1)}
    </button>`).join('')
  check.disabled = true
  check.firstElementChild.textContent = 'Fold & check'
  feedback.textContent = ''
  draw()
}

function showResult() {
  const [target, other, reason] = puzzles[round]
  checked = true
  attempts.push({ target, pick, correct: pick === other })
  const verdict = pick === other
    ? `Yes, the ${pick} is opposite the ${target}.`
    : `The ${pick} shares an edge with the ${target}. The ${other} is opposite.`
  feedback.textContent = verdict + ' ' + reason
  check.firstElementChild.textContent = round + 1 === puzzles.length ? 'Play again' : 'Next puzzle'
  feedback.scrollIntoView({ block: 'nearest' })
}

function foldAndCheck() {
  const from = fold.valueAsNumber
  const start = performance.now()
  const instant = matchMedia('(prefers-reduced-motion: reduce)').matches
  function step(now) {
    const progress = instant || from === 90 ? 1 : Math.min((now - start) / 720, 1)
    fold.value = from + progress * (90 - from)
    draw()
    if (progress === 1) showResult()
    else animation = requestAnimationFrame(step)
  }
  animation = requestAnimationFrame(step)
}

byId('picks').onclick = event => choose(event.target.closest('button')?.value)
check.onclick = () => {
  cancelAnimationFrame(animation)
  if (!checked) return foldAndCheck()
  start((round + 1) % puzzles.length)
  document.querySelector('h2').focus()
}
byId('restart').onclick = () => start(0)
byId('flip').onclick = () => {
  turn += 180
  tilt = -tilt
  draw()
}
fold.oninput = () => {
  cancelAnimationFrame(animation)
  draw()
}
fold.onchange = () => {
  if (fold.valueAsNumber === 90 && pick && !checked) showResult()
}

// A tap selects the browser's topmost print. A drag only changes the view.
let press
stage.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return
  const id = event.target.closest('[data-print]')?.dataset.print
  press = { id, x: event.clientX, y: event.clientY, turn, tilt }
  stage.setPointerCapture(event.pointerId)
}
stage.onpointermove = event => {
  if (!press || !event.isPrimary) return
  const dx = event.clientX - press.x, dy = event.clientY - press.y
  if (!press.moved && Math.hypot(dx, dy) < 5) return
  press.moved = true
  turn = press.turn + dx / 2
  tilt = Math.max(-80, Math.min(80, press.tilt - dy / 2))
  draw()
}
stage.onpointerup = event => {
  if (event.isPrimary && press && !press.moved) choose(press.id)
}
stage.onlostpointercapture = () => { press = null }
stage.onkeydown = event => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
  event.preventDefault()
  if (event.key === 'ArrowLeft') turn -= 15
  if (event.key === 'ArrowRight') turn += 15
  if (event.key === 'ArrowUp') tilt = Math.min(80, tilt + 15)
  if (event.key === 'ArrowDown') tilt = Math.max(-80, tilt - 15)
  draw()
}

start(0)
