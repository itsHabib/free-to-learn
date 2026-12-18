const pick = selector => document.querySelector(selector)
const duration = 8
const full = [0, duration]
const zoom = [1, 3]
const beats = [...document.querySelectorAll('.beats button')]
const copy = pick('#copy')
const share = pick('[data-fix]')
const x = fraction => 47 + 746 * fraction
let selected = 2
let shareTime = false

// Make a repeatable drum pattern at 200 samples per second.
// Both views draw the same samples. Only their horizontal spacing changes.
function amplitude(sample) {
  const beat = Math.floor((sample + 5) / 100)
  const age = sample - beat * 100
  const strength = [1, .55, .86, .42, 1, .69, .9, .49][beat % 8]
  const texture = .27 + .73 * Math.abs(Math.cos(sample * .91) * Math.cos(sample * .41))
  const shape = age < 0 ? (5 + age) / 5 : Math.exp(-age / 31)
  return 1.8 + 46 * strength * shape * texture
}

function wave(range, y) {
  const upper = []
  const lower = []
  for (let sample = range[0] * 200; sample <= range[1] * 200; sample++) {
    const left = x(fractionAt(sample / 200, range))
    const height = amplitude(sample)
    upper.push(left + ',' + (y - height))
    lower.push(left + ',' + (y + height))
  }
  return 'M' + upper.concat(lower.reverse()).join('L') + 'Z'
}

function ruler(range, y) {
  return Array.from({ length: 5 }, (_, i) => {
    const left = x(i / 4)
    return `<path d="M${left} ${y}v10" stroke="#feb9ce" stroke-width="3"/>
      <text x="${left}" y="${y + 45}" text-anchor="middle" font-size="34" fill="#ffe2dc">${timeAt(i / 4, range)} s</text>`
  }).join('')
}

function drawTrack() {
  const left = x(fractionAt(zoom[0], full))
  const right = x(fractionAt(zoom[1], full))
  for (const element of [pick('#clip'), pick('#region')]) {
    element.setAttribute('x', left)
    element.setAttribute('width', right - left)
  }
  const shape = `M${left} 286H${right}L793 348H47Z`
  pick('#ribbon').setAttribute('d', shape)
  pick('#weave').setAttribute('d', shape)
  pick('#bounds').setAttribute('d', `M${left} 82V222M${right} 82V222`)
  pick('#take').textContent = `Whole track · ${duration} s`
  pick('#full').setAttribute('d', wave(full, 175))
  pick('#zoom').setAttribute('d', wave(zoom, 443))
  pick('#rulers').innerHTML = ruler(full, 225) + ruler(zoom, 493)
}

// Move the time label inward at the edges. Its line stays on the exact sample.
function mark(fraction, time, top) {
  const offset = Math.max(84, Math.min(756, x(fraction))) - x(fraction)
  return `<g transform="translate(${x(fraction)} ${top})">
    <path d="M0 40V137" stroke="#231236" stroke-width="10"/>
    <path d="M0 40V137" stroke="#fffbe2" stroke-width="5"/>
    <path d="M-13 38H13L0 53Z" fill="#fffbe2"/>
    <rect x="${offset - 72}" width="144" height="41" rx="5" fill="#fffbe2"/>
    <text x="${offset}" y="32" font-weight="800" font-size="34" text-anchor="middle" fill="#211033">${time} s</text>
  </g>`
}

function draw() {
  copy.setAttribute('aria-pressed', !shareTime)
  share.setAttribute('aria-pressed', shareTime)
  beats.forEach(button => button.setAttribute('aria-pressed', parseFloat(button.textContent) === selected))
  const { fullX, zoomX, zoomTime } = markers(selected, full, zoom, shareTime)
  pick('#markers').innerHTML = mark(fullX, selected, 87) + mark(zoomX, zoomTime, 355)
  pick('[data-scene]').setAttribute('aria-label',
    `Whole track from 0 to ${duration} seconds marked at ${selected} seconds. Close-up from 1 to 3 seconds marked at ${zoomTime} seconds.`)
  const difference = zoomTime - selected
  const side = difference > 0 ? 'late' : 'early'
  pick('#offset').textContent = difference ? `${Math.abs(difference)} s ${side}` : 'Same hit'
  pick('#message').textContent = shareTime
    ? `The hit at ${selected} s is ${fullX * 100}% across the whole track and ${zoomX * 100}% across the close-up. Both marks point to ${zoomTime} s.`
    : `Both marks sit ${fullX * 100}% across. The close-up starts at 1 s, so its mark lands at ${zoomTime} s. You selected ${selected} s.`
  pick('#message').textContent = pick('#message').textContent.replaceAll(/(\d) s\b/g, '$1\u00a0s')
  pick('#worked').textContent = `At 2 s, the hit is 2 ÷ ${duration} = ${200 / duration}% across the whole track. The close-up covers 1 to 3 s. In that view the hit is (2 − 1) ÷ (3 − 1) = 50% across.`
}

copy.addEventListener('click', () => { shareTime = false; draw() })
share.addEventListener('click', () => { shareTime = true; draw() })
for (const button of beats) {
  button.addEventListener('click', () => {
    selected = parseFloat(button.textContent)
    draw()
  })
}
drawTrack()
draw()
