const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const picture = reefPrint()
const power = document.querySelector('#power')
const middle = document.querySelector('#middle')
const fix = document.querySelector('[data-fix]')
const choices = document.querySelectorAll('[data-point]')
const start = { scale: 1, x: 0, y: 0 }
const centre = { x: 480, y: 300 }
const targets = { eye: { x: 640, y: 180 }, star: { x: 288, y: 444 }, centre }
let selected = 'eye'
let hold = false

function mark(target, point, gap) {
  const path = new Path2D()
  path.arc(target.x, target.y, 39, 0, Math.PI * 2)
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    path.moveTo(target.x + dx * 33, target.y + dy * 33)
    path.lineTo(target.x + dx * 51, target.y + dy * 51)
  }
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#092236cd'
  ctx.lineWidth = 8
  ctx.stroke(path)
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 4
  ctx.stroke(path)
  if (gap < 52) return
  ctx.save()
  ctx.translate(target.x, target.y)
  ctx.rotate(Math.atan2(point.y - target.y, point.x - target.x))
  ctx.beginPath()
  ctx.moveTo(43, 0)
  ctx.lineTo(gap, 0)
  ctx.strokeStyle = '#092236'
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.setLineDash([4, 7])
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.restore()
}

function describe(target, point, gap) {
  if (selected === 'centre') return 'Both methods keep the centre still. Try a point closer to the edge.'
  if (power.valueAsNumber === 1) return 'The picture is at its original size. Zoom in to test the ring.'
  if (gap < .01) return 'The picture grew around the ring. The spot beneath it stayed still.'
  const x = Math.round(point.x - target.x)
  const y = Math.round(point.y - target.y)
  const name = selected === 'eye' ? 'eye' : 'star'
  return 'The ' + name + ' moved ' + Math.abs(x) + ' picture pixels ' + (x > 0 ? 'right' : 'left') +
    ' and ' + Math.abs(y) + (y > 0 ? ' down' : ' up') + '. The picture centre stayed still.'
}

function render() {
  const target = targets[selected]
  const zoom = power.valueAsNumber
  const { view, point, gap } = compareZoom(start, centre, target, zoom, hold)
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.drawImage(picture, view.x, view.y, 960 * zoom, 600 * zoom)
  mark(target, point, gap)
  choices.forEach(b => b.setAttribute('aria-pressed', b.dataset.point === selected))
  middle.setAttribute('aria-pressed', !hold)
  fix.setAttribute('aria-pressed', hold)
  document.querySelector('#scale').textContent = zoom.toFixed(2) + '×'
  power.setAttribute('aria-valuetext', zoom.toFixed(2) + ' times')
  const distance = document.querySelector('#gap')
  distance.classList.toggle('held', gap < .01)
  distance.textContent = Math.round(gap) + ' px drift'
  document.querySelector('#why').textContent = describe(target, point, gap)
}

choices.forEach(button => button.onclick = () => {
  selected = button.dataset.point
  render()
})
power.oninput = render
middle.onclick = () => { hold = false; render() }
fix.onclick = () => { hold = true; render() }
render()
