const pick = selector => document.querySelector(selector)
const steady = 7
const burst = pick('#burst')
const average = pick('#average')
const peak = pick('[data-fix]')

// Keep the sky identical when the reader changes a count.
function landscape() {
  const marks = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')
  pick('#stars').innerHTML = marks(103, i =>
    `<circle cx="${i * 137 % 840}" cy="${i * i * 13 % 174}" r="${1 + i % 3 / 3}" fill="#ffe8bd" opacity=".66"/>`)
  pick('#grass').innerHTML = marks(186, i => {
    const x = i * 67 % 875 - 10
    const y = 174 + i * i * 17 % 166
    return `<path d="M${x} 421Q${x + 16} 270 ${x - 20} ${y}Q${x + 32} 326 ${x + 14} 421" fill="${i % 2 ? '#0a2832' : '#0c363a'}"/>`
  })
  pick('#meadow').innerHTML = marks(49, i =>
    `<circle cx="${i * 241 % 840}" cy="${100 + i * i * 11 % 304}" r="${7 + i % 5 * 4}" fill="url(#aura)"/>`)
}

function jar(value, index, best) {
  const unit = 9.25
  const top = 436 - unit * value
  const dots = Array.from({ length: value }, (_, j) => {
    const x = (j * 49 + index * 19 + j * j * 3) % 85 - 42
    const y = top + (j + .5) * unit
    return `<circle cx="${x}" cy="${y}" r="22" fill="url(#aura)"/>
      <circle cx="${x}" cy="${y}" r="3.5" fill="#ffffc1"/>`
  }).join('')
  return `<g transform="translate(${104 + index * 158} 0)">
    <use href="#jar"/>
    <path d="M-50 ${top}H50V422Q50 438 34 438H-34Q-50 438 -50 422Z" fill="url(#light)"/>
    <path d="M-50 ${top}H50" stroke="#f4ff9e" stroke-width="4"/>
    ${dots}
    <g text-anchor="middle" font-family="system-ui,sans-serif" font-weight="650" fill="#fffbd9">
      <text y="${top - 13}" font-size="45" stroke="#172f35" stroke-width="6" paint-order="stroke">${value}</text>
      ${best ? '<rect x="-61" y="476" width="122" height="51" rx="26" fill="#e2fa8b"/>' : ''}
      <text y="514" font-size="34" fill="${best ? '#10271e' : '#fffbd9'}">Min ${index + 1}</text>
    </g>
  </g>`
}

function show(usePeak) {
  average.setAttribute('aria-pressed', !usePeak)
  peak.setAttribute('aria-pressed', usePeak)
  const groups = [[3, 5, 4, 4], [7, 7, 8, 2], [2, 2, Number(burst.value), 2],
    [steady, steady, steady, steady], [2, 3, 5, 2]]
  const { values, highest, minutes } = compare(groups, usePeak)
  pick('#jars').innerHTML = values.map((value, i) => jar(value, i, value === highest)).join('')
  const measure = usePeak ? 'Peak' : 'Average'
  pick('[data-scene]').setAttribute('aria-label', `${measure} flashes per 15 seconds from minute 1 to 5. ${values.join(', ')}.`)
  pick('#caption').textContent = `${measure} flashes per 15 seconds. The highest line marks the leading minute.`
  pick('#leader').textContent = `Minute ${minutes.join(' & ')} · ${highest} flashes`
  pick('#reason').textContent = usePeak
    ? `The peak keeps the largest count in each minute. A quiet clip cannot lower that count.`
    : 'The average shares the flashes equally across four clips. A quiet clip can hide a burst.'
  const clips = groups[2]
  burst.setAttribute('aria-valuetext', burst.value + ' flashes')
  pick('#readings').innerHTML = clips.map(n => `<span>${n}</span>`).join('')
  pick('#math').textContent = usePeak
    ? `Minute 3 peaks at ${values[2]} flashes.`
    : `(${clips.join(' + ')}) ÷ 4 = ${values[2]} flashes`
  pick('tbody').innerHTML = groups.map((counts, i) => `<tr><th scope="row">${i + 1}</th>
    <td>${counts.join(', ')}</td><td>${summarize(counts, false)}</td><td>${summarize(counts, true)}</td></tr>`).join('')
}

landscape()
average.addEventListener('click', () => show(false))
peak.addEventListener('click', () => show(true))
burst.addEventListener('input', () => show(peak.getAttribute('aria-pressed') === 'true'))
show(false)
