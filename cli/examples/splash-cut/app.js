const canvas = document.querySelector('canvas')
const paint = splashIllustrator(canvas)
const clip = document.querySelector('#clip')
const ticks = document.querySelector('#ticks')
const coarse = document.querySelector('#coarse')
const fine = document.querySelector('[data-fix]')
const peak = 125
let precise = false

function distance(frame) {
  const count = Math.abs(frame - peak)
  if (!count) return 'On the peak'
  return count + (count === 1 ? ' frame' : ' frames') + (frame > peak ? ' late' : ' early')
}

function explain(start, offset, { frame, step, atLimit }) {
  const move = offset < 0 ? ' − ' : ' + '
  const sum = start + move + Math.abs(offset) + ' × ' + step + ' = ' + (start + offset * step) + '. '
  if (atLimit) return sum + 'The clip stops at frame ' + frame + '.'
  if (frame === peak) return sum + 'The middle spike touches the dashed line.'
  if (Math.abs(start - peak) > 8) return sum + 'Move Full clip closer to frame ' + peak + '.'
  if (!precise) return sum + 'A jump of ' + step + ' skips frame ' + peak + '.'
  return sum + 'Move the lower slider ' + (frame < peak ? 'right' : 'left') + ' to reach the peak.'
}

function render() {
  const start = clip.valueAsNumber
  const offset = ticks.valueAsNumber
  const sample = scrub(start, offset, precise)
  const frame = sample.frame
  paint(frame)
  const subject = frame <= 84 ? 'A falling gold drop' : frame >= 184 ? 'Rings on a pool' : 'A crown of gold droplets'
  canvas.setAttribute('aria-label', subject + ' at frame ' + frame + '.')
  coarse.setAttribute('aria-pressed', !precise)
  fine.setAttribute('aria-pressed', precise)
  clip.setAttribute('aria-valuetext', 'Frame ' + start)
  document.querySelector('#base').textContent = 'Frame ' + start
  document.querySelector('#frame').textContent = frame
  const tickText = (offset > 0 ? '+' : '') + offset + (Math.abs(offset) === 1 ? ' tick' : ' ticks')
  ticks.setAttribute('aria-valuetext', tickText)
  document.querySelector('#offset').textContent = tickText
  document.querySelector('#distance').textContent = distance(frame)
  document.querySelector('#why').textContent = explain(start, offset, sample)
}

clip.max = lastFrame
clip.step = stride
clip.value = clip.defaultValue
document.querySelectorAll('.step').forEach(node => node.textContent = stride)
document.querySelector('#jump').textContent = scrub(120, 1, false).frame
clip.oninput = ticks.oninput = render
coarse.onclick = () => { precise = false; render() }
fine.onclick = () => { precise = true; render() }
render()
