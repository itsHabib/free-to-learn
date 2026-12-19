const original = { star: 'amber', letters: 'pink', arrow: 'blue' }
const historyRows = [
  { id: 'a', light: 'star', colour: 'pink' },
  { id: 'b', light: 'letters', colour: 'mint' },
  { id: 'c', light: 'arrow', colour: 'amber' }
]
const lights = {
  star: document.querySelector('#star'),
  letters: document.querySelector('#letters'),
  arrow: document.querySelector('#arrowLight')
}
const state = document.querySelector('#state')
const changes = document.querySelector('#changes')
const all = document.querySelector('#all')
const old = document.querySelector('#old')
const skip = document.querySelector('[data-fix]')
let target = historyRows[0].id
let method = old

function title(light) {
  return light[0].toUpperCase() + light.slice(1)
}

function explain(index) {
  const later = historyRows.length - index - 1
  const row = historyRows[index]
  const label = 'change ' + (index + 1)
  if (method === all) return ['All edits visible', 'The sign includes ' + label + '. Choose a method to undo it.']
  if (later === 0) return ['No later edits', 'You chose the last change. Both methods leave the earlier colours in place.']
  const count = (method === old ? 0 : later) + ' of ' + later + ' later ' + (later === 1 ? 'edit' : 'edits') + ' kept'
  if (method === old) return [count, 'Rewind stops before ' + label + '. It loses every change that follows.']
  if (historyRows.slice(index + 1).some(edit => edit.light === row.light)) {
    return [count, 'A later edit sets the same light again. Its new colour stays.']
  }
  return [count, 'Only ' + label + ' is missing. The sign keeps the later colours.']
}

function render() {
  const id = method === all ? null : target
  const sign = restore(original, historyRows, id, method === skip)
  state.replaceChildren()
  for (const [light, colour] of Object.entries(sign)) {
    lights[light].dataset.colour = colour
    const label = document.createElement('span')
    label.dataset.colour = colour
    label.textContent = title(light) + ' ' + colour
    state.append(label)
  }
  for (const button of changes.children) button.setAttribute('aria-pressed', button.dataset.id === target)
  for (const button of [all, old, skip]) button.setAttribute('aria-pressed', method === button)
  const [count, reason] = explain(historyRows.findIndex(edit => edit.id === target))
  document.querySelector('#kept').textContent = count
  document.querySelector('#why').textContent = reason
}

function addRow(edit, i) {
  const before = restore(original, historyRows, edit.id, false)
  const row = document.createElement('button')
  row.dataset.id = edit.id
  row.textContent = (i + 1) + '. ' + title(edit.light)
  const colours = document.createElement('span')
  colours.textContent = before[edit.light] + ' → ' + edit.colour
  row.append(colours)
  row.onclick = () => { target = edit.id; render() }
  changes.append(row)
}
historyRows.forEach(addRow)
for (const button of [all, old, skip]) button.onclick = () => { method = button; render() }
render()
