const poster = document.querySelector('#poster')
const zoom = document.querySelector('#zoom')
const full = document.querySelector('#raw')
const fit = document.querySelector('[data-fix]')
const verdict = document.querySelector('#verdict')
const densities = document.querySelectorAll('.density button')
const samples = document.querySelectorAll('[data-at]')
const numeral = n => n.toLocaleString('en-US')
let density = 3
let capped = false

document.querySelector('#allowance').textContent = numeral(pixelLimit)

function inspect(button) {
  for (const area of samples) area.setAttribute('aria-pressed', area === button)
  const [x, y] = button.dataset.at.split(',').map(Number)
  document.querySelector('#marker').setAttribute('x', x - 16)
  document.querySelector('#marker').setAttribute('y', y - 16)
  document.querySelector('#leader').setAttribute('d', 'M' + (x + 16) + ' ' + y + 'L528 288')
  const s = poster.width / 640
  document.querySelector('#sample-size').textContent = 'Lens · ' + (32 * s) + ' × ' + (32 * s) + ' pixels'
  const lens = zoom.getContext('2d')
  lens.imageSmoothingEnabled = false
  lens.drawImage(poster, (x - 16) * s, (y - 16) * s, 32 * s, 32 * s, 0, 0, zoom.width, zoom.height)
}

function printPreview() {
  full.setAttribute('aria-pressed', !capped)
  fit.setAttribute('aria-pressed', capped)
  densities.forEach((button, i) => button.setAttribute('aria-pressed', i + 1 === density))
  const size = bitmap(640, 400, density, capped)
  poster.width = size.width
  poster.height = size.height
  paintPoster(poster)
  inspect(document.querySelector('[data-at][aria-pressed=true]'))

  const pixels = poster.width * poster.height
  const difference = pixels - pixelLimit
  document.querySelector('#print-size').textContent = numeral(poster.width) + ' × ' + numeral(poster.height)
  document.querySelector('#total').textContent = numeral(pixels) + ' pixels'
  verdict.classList.toggle('fits', difference <= 0)
  if (difference > 0) verdict.textContent = numeral(difference) + ' over budget. Both sides grew by ' + density + '×.'
  if (difference === 0) {
    const changed = poster.width < 640 * density
    verdict.textContent = 'On budget at ' + poster.width / 640 + '×. ' + (changed ? 'The lens shows a coarser grid.' : 'The full request fits.')
  }
  if (difference < 0) verdict.textContent = 'Within budget. The full request fits with ' + numeral(-difference) + ' pixels to spare.'
}

densities.forEach((button, i) => button.onclick = () => {
  density = i + 1
  printPreview()
})
samples.forEach(button => button.onclick = () => inspect(button))
full.onclick = () => { capped = false; printPreview() }
fit.onclick = () => { capped = true; printPreview() }
printPreview()
