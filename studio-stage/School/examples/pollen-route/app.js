const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const boxes = document.querySelector('#boxes')
const outline = document.querySelector('#outline')
const arrival = document.querySelector('#new')
const both = document.querySelector('[data-fix]')
const back = document.querySelector('#prev')
const next = document.querySelector('#next')
const garden = paintGarden(canvas.width, canvas.height)
const stops = [
  { x: 160, y: 198 }, { x: 435, y: 112 }, { x: 777, y: 195 },
  { x: 642, y: 400 }, { x: 300, y: 465 }
]
let hop = 1
let repair = false
let restored = []

function move(index) {
  const from = stops[index - 1]
  const to = stops[index]
  restored = patches(from, to, repair)
  for (const { x, y, width, height } of restored) {
    ctx.drawImage(garden, x, y, width, height, x, y, width, height)
  }
  paintBee(ctx, to, to.x < from.x)
}

// Advancing one hop uses only move(). A new comparison needs a clean start.
function replay() {
  ctx.drawImage(garden, 0, 0)
  paintBee(ctx, stops[0], false)
  restored = []
  for (let i = 1; i <= hop; i++) move(i)
  report()
}

function trace() {
  const description = 'A bee crossing a garden of poppies.'
  const hint = outline.checked && restored.length ? ' Dashed boxes mark the restored patches.' : ''
  document.querySelector('[data-scene]').setAttribute('aria-label', description + hint)
  boxes.replaceChildren()
  if (!outline.checked) return
  for (const box of restored) {
    const group = document.createElementNS(boxes.namespaceURI, 'g')
    const rect = document.createElementNS(boxes.namespaceURI, 'rect')
    for (const key of Object.keys(box)) rect.setAttribute(key, box[key])
    group.append(rect, rect.cloneNode())
    boxes.append(group)
  }
}

function report() {
  trace()
  arrival.setAttribute('aria-pressed', !repair)
  both.setAttribute('aria-pressed', repair)
  back.disabled = hop === 0
  next.disabled = hop === stops.length - 1
  document.querySelector('#where').textContent = 'Hop ' + hop + ' of ' + (stops.length - 1)
  const pixels = restored.reduce((total, box) => total + box.width * box.height, 0)
  const percent = 100 * pixels / (canvas.width * canvas.height)
  document.querySelector('#count').textContent = pixels.toLocaleString('en-US') + ' pixels'
  document.querySelector('#area').textContent = Number(percent.toFixed(2)) + '% of the garden'
  const ghosts = repair ? 0 : hop
  document.querySelector('#marks').textContent = ghosts + (ghosts === 1 ? ' old image' : ' old images')
  const note = document.querySelector('#explanation')
  if (!hop) note.textContent = 'The bee starts on the left. No patches have changed yet.'
  else if (repair) note.textContent = 'The first patch erases the old bee. The second gives it a clean place to land.'
  else note.textContent = 'The arrival patch misses the last flower. Its bee stays on the canvas.'
}

const box = patch(stops[0], margin)
document.querySelector('#math').textContent = 'Each patch measures ' + box.width + ' × ' + box.height +
  ' pixels. Copying two of them restores ' + (2 * box.width * box.height).toLocaleString('en-US') +
  ' of the 640,000 garden pixels. We then draw the bee once. This counts the background copies alone.'
back.onclick = () => { hop--; replay() }
next.onclick = () => { hop++; move(hop); report() }
arrival.onclick = () => { repair = false; replay() }
both.onclick = () => { repair = true; replay() }
outline.onchange = trace
replay()
