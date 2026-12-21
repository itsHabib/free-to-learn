const distances = [44, 49, 51, 49, 51, 52, 56, 51, 49, 45, 44]
const route = document.querySelector('#route')
const single = document.querySelector('#single')
const split = document.querySelector('[data-fix]')
const back = document.querySelector('#back')
const next = document.querySelector('#next')
const near = midpoint - margin
const far = midpoint + margin
let useTwo = false
let current = 4

distances.forEach((distance, i) => {
  const stop = document.createElement('button')
  stop.textContent = distance
  stop.setAttribute('aria-label', 'Stop ' + (i + 1) + ', ' + distance + ' metres')
  stop.onclick = () => { current = i; show() }
  route.append(stop)
})

// Let keyboard users scrub the route with one tab stop.
route.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  const step = event.key === 'ArrowLeft' ? -1 : 1
  current = Math.max(0, Math.min(distances.length - 1, current + step))
  show()
  route.children[current].focus()
})

function cause(frame) {
  if (!current) return 'The tour starts close enough to see all the marks.'
  if (!useTwo) return frame.detail
    ? 'At ' + frame.distance + ' m the clock is inside the ' + midpoint + ' m limit. The minute marks show.'
    : 'At ' + frame.distance + ' m the clock is beyond ' + midpoint + ' m. The minute marks are hidden.'
  if (frame.distance >= far) return 'The camera reached the outer limit. The clock drops its fine lines.'
  if (frame.distance <= near) return 'The camera reached the inner limit. The clock shows its fine lines.'
  return 'Between ' + near + ' and ' + far + ' m, the clock keeps the ' + (frame.detail ? 'detailed' : 'plain') + ' face from the last stop.'
}

function show() {
  // Reconstruct the whole approach so jumping backward and switching rules agree.
  const frame = walk(distances.slice(0, current + 1), useTwo).at(-1)
  Array.from(route.children).forEach((button, i) => {
    button.setAttribute('aria-pressed', i === current)
    button.tabIndex = i === current ? 0 : -1
  })
  back.disabled = current === 0
  next.disabled = current === distances.length - 1
  single.setAttribute('aria-pressed', !useTwo)
  split.setAttribute('aria-pressed', useTwo)
  document.querySelector('#step').textContent = 'Stop ' + (current + 1) + ' of ' + distances.length
  document.querySelector('#distance').textContent = frame.distance + ' m'
  document.querySelector('#rule').textContent = useTwo
    ? 'Show marks at ' + near + ' m or closer. Hide them at ' + far + ' m or farther.'
    : 'Show marks at ' + midpoint + ' m or closer. Hide them farther away.'
  const scale = midpoint / frame.distance
  document.querySelector('#tower').setAttribute('transform', 'translate(382 287) scale(' + scale + ') translate(-382 -287)')
  document.querySelector('#ornament').style.display = frame.detail ? '' : 'none'
  document.querySelector('#reading').textContent = (frame.detail ? 'Detailed' : 'Plain') +
    ' · ' + frame.switches + (frame.switches === 1 ? ' switch' : ' switches')
  document.querySelector('#note').textContent = cause(frame)
}

single.onclick = () => { useTwo = false; show() }
split.onclick = () => { useTwo = true; show() }
back.onclick = () => { current--; show() }
next.onclick = () => { current++; show() }
show()
