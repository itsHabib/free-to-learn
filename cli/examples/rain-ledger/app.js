const pick = selector => document.querySelector(selector)
const wednesday = 0
const week = [6, 2, wednesday, 5, 7, 4, 1]
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const fill = pick('#fill')
const gaps = pick('[data-fix]')
const presets = [...document.querySelectorAll('[data-days]')]
const x = day => 162 + 98 * day
const y = mm => 442 - 29 * mm
let active = presets[0]
let leaveGaps = false

function grid() {
  const columns = days.map((name, day) => `
    <path d="M${x(day)} 180V460" stroke="#b0c9bb" stroke-width="1.5"/>
    <text x="${x(day)}" y="499" text-anchor="middle" font-weight="640" font-size="34" fill="#234936">${name}</text>`)
  const rows = Array.from({ length: 9 }, (_, mm) => `
    <path d="M125 ${y(mm)}H790" stroke="${mm ? '#b0c9bb' : '#436959'}" stroke-width="${mm ? 1.5 : 3}"/>
    ${mm % 4 ? '' : `<text x="93" y="${y(mm) + 10}" text-anchor="middle" fill="#365950" font-size="31">${mm}</text>`}`)
  pick('#paperGrid').innerHTML = rows.join('') + columns.join('')
}

function gap(day) {
  return `<g transform="translate(${x(day)} 0)">
    <rect x="-41" y="182" width="82" height="278" rx="12" fill="url(#lines)"/>
    <circle cy="219" r="27" fill="#fff9e4" stroke="#875421" stroke-width="3"/>
    <text y="233" font-size="41" font-weight="750" text-anchor="middle" fill="#77421c">?</text>
  </g>`
}

function mark({ day, mm }) {
  return `<g transform="translate(${x(day)} ${y(mm)})">
    <circle r="11" fill="#fffae9" stroke="#145291" stroke-width="6"/>
    <text y="-21" text-anchor="middle" font-size="35" font-weight="750" fill="#124881"
      stroke="#fffae9" stroke-width="9" paint-order="stroke">${mm}</text>
  </g>`
}

function drawLine(points) {
  const path = points.map(({ day, mm }) => x(day) + ',' + y(mm)).join(' ')
  return `<polyline points="${path}" fill="none" stroke="#145291" stroke-width="7" stroke-linejoin="round"/>`
}

function draw() {
  fill.setAttribute('aria-pressed', !leaveGaps)
  gaps.setAttribute('aria-pressed', leaveGaps)
  presets.forEach(button => button.setAttribute('aria-pressed', button === active))
  const lost = active.dataset.days.split(',').filter(Boolean).map(Number)
  const readings = week.map((mm, day) => lost.includes(day) ? null : mm)
  const { segments, dry, missing } = rainfall(readings, leaveGaps)
  const blanks = leaveGaps ? missing.map(gap).join('') : ''
  pick('#chart').innerHTML = blanks + segments.map(drawLine).join('') + segments.flat().map(mark).join('')
  const count = dry.length
  const label = count === 1 ? 'day' : 'days'
  const names = dry.map(day => days[day]).join(' and ')
  pick('#total').textContent = `${count} dry ${label} shown`
  pick('#caption').textContent = count ? `The line touches zero on ${names}.` : 'No point sits at zero.'
  const absent = missing.map(day => days[day]).join(' and ')
  let explanation = 'Every day has a reading. Both rules draw the same points.'
  if (missing.length) {
    explanation = leaveGaps
      ? `The chart leaves ${absent} blank. A question mark means the club has no reading for that day.`
      : `The chart gives ${absent} a zero. The club has no reading to support that claim.`
  }
  pick('#reason').textContent = explanation
  const value = mm => mm === null ? 'Missing' : mm + ' mm'
  const description = readings.map((mm, i) => days[i] + ' ' + value(mm)).join(', ')
  pick('[data-scene]').setAttribute('aria-label', `Rainfall log. ${description}. ${pick('#caption').textContent} ${explanation}`)
  pick('dl').innerHTML = readings.map((mm, i) =>
    `<div><dt>${days[i]}</dt><dd>${value(mm)}</dd></div>`).join('')
}

fill.addEventListener('click', () => { leaveGaps = false; draw() })
gaps.addEventListener('click', () => { leaveGaps = true; draw() })
for (const button of presets) {
  button.addEventListener('click', () => { active = button; draw() })
}
grid()
draw()
