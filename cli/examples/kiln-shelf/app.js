const cabinet = document.querySelector('#cabinet')
const list = document.querySelector('#collection')
const all = document.querySelector('#all')
const nearby = document.querySelector('[data-fix]')
const half = document.querySelector('#half')
const count = 240
const middle = 119
let rowHeight
let windowed = false

function shelf(index) {
  const row = document.createElement('li')
  row.setAttribute('aria-posinset', index + 1)
  row.setAttribute('aria-setsize', count)
  row.dataset.index = index
  row.style.top = index * rowHeight + 'px'
  const tag = document.createElement('span')
  tag.textContent = String(index + 1).padStart(3, '0')
  row.append(tag)
  for (let column = 0; column < 3; column++) row.append(pot(index * 3 + column))
  return row
}

function mount(startAt, stopAt) {
  // Retain every row that still belongs in the window, in reading order.
  for (const row of Array.from(list.children)) {
    const index = Number(row.dataset.index)
    if (index < startAt || index >= stopAt) row.remove()
  }
  let next = list.firstElementChild
  for (let index = startAt; index < stopAt; index++) {
    if (next && Number(next.dataset.index) === index) next = next.nextElementSibling
    else list.insertBefore(shelf(index), next)
  }
}

function report({ first, end, startAt, stopAt }) {
  const pots = list.querySelectorAll('li > svg').length
  document.querySelector('#pots').textContent = pots + ' pots on the page'
  document.querySelector('#bounds').textContent = 'Shelves on the page · ' + (startAt + 1) + '–' + stopAt
  document.querySelector('#visible').textContent = 'In view · ' + (first + 1) + '–' + end
  const reason = document.querySelector('#reason')
  const extra = list.childElementCount - (end - first)
  reason.textContent = windowed
    ? 'The list holds space for all ' + count + ' shelves. It keeps ' + extra + ' extra ' + (extra === 1 ? 'row' : 'rows') + ' near the view.'
    : 'The page holds ' + extra + ' entire shelves outside the view.'
}

let last
function update() {
  const view = shelves(cabinet.scrollTop, cabinet.clientHeight, rowHeight, count, windowed)
  if (last && last.first === view.first && last.end === view.end) return
  if (!last || view.startAt !== last.startAt || view.stopAt !== last.stopAt) mount(view.startAt, view.stopAt)
  half.disabled = view.end === count && cabinet.scrollTop + cabinet.clientHeight >= count * rowHeight
  report(view)
  last = view
}

function size() {
  const height = 2 * Math.max(43, Math.round(cabinet.clientWidth / 10))
  if (height === rowHeight) return
  const position = rowHeight ? cabinet.scrollTop / rowHeight : middle
  rowHeight = height
  cabinet.style.height = 3 * rowHeight + 'px'
  list.style.height = count * rowHeight + 'px'
  list.style.setProperty('--height', rowHeight + 'px')
  for (const row of list.children) row.style.top = row.dataset.index * rowHeight + 'px'
  cabinet.scrollTop = Math.round(position * rowHeight)
  const length = (count * rowHeight).toLocaleString('en-US')
  const offset = (middle * rowHeight).toLocaleString('en-US')
  document.querySelector('#example').textContent = 'Here each shelf is ' + rowHeight +
    ' pixels tall. The list needs 240 × ' + rowHeight + ' = ' + length + ' pixels. Shelf 120 starts after 119 shelves, ' +
    offset + ' pixels from the top. With Nearby shelves, we keep up to ' + neighbors +
    (neighbors === 1 ? ' extra shelf' : ' extra shelves') + ' on each side so the next pots are ready to scroll into view.'
  last = null
  update()
}

function mode(enabled) {
  windowed = enabled
  all.setAttribute('aria-pressed', !enabled)
  nearby.setAttribute('aria-pressed', enabled)
  last = null
  update()
}
function jump(index) {
  cabinet.scrollTop = index * rowHeight
  update()
}
all.onclick = () => mode(false)
nearby.onclick = () => mode(true)
document.querySelector('#start').onclick = () => jump(0)
document.querySelector('#middle').onclick = () => jump(middle)
document.querySelector('#end').onclick = () => jump(count - 3)
half.onclick = () => jump(cabinet.scrollTop / rowHeight + .5)
cabinet.addEventListener('scroll', update)
size()
new ResizeObserver(size).observe(cabinet)
