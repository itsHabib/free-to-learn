// Every pot has a stable number. Scrolling back to it reproduces the same glaze.
const artwork = document.querySelector('#library defs')
const clay = [
  ['cobalt', '#184794', '#f8edd0', '#ecb45c'],
  ['vermilion', '#dc5831', '#ffdd9b', '#68263b'],
  ['jade', '#278675', '#fff0b0', '#0c4f53'],
  ['ivory', '#fff1cf', '#21529a', '#c75735'],
  ['plum', '#723957', '#ffd478', '#df817b'],
  ['turquoise', '#4db7ae', '#0e4560', '#fff5c6'],
  ['saffron', '#f7ad28', '#482857', '#c94127'],
  ['celadon', '#93bd88', '#234756', '#ffeea8'],
  ['ink', '#29334d', '#f5b954', '#ff875c']
]

// Each vessel starts at the rim. The path includes both sides and the foot.
const forms = [
  ['flask', 21, 22, 'M68 21Q79 50 60 59C13 83 37 134 69 138Q90 142 111 138C143 134 167 83 120 59Q101 50 112 21Z'],
  ['handled urn', 13, 27, 'M63 13Q77 35 48 46C15 59 42 107 61 127L57 137Q90 144 123 137L119 127C138 107 165 59 132 46Q103 35 117 13Z'],
  ['bowl', 68, 72, 'M18 68Q29 118 66 128V137Q90 143 114 137V128Q151 118 162 68Z'],
  ['ginger jar', 40, 32, 'M58 40V50Q20 59 36 106L49 136Q90 145 131 136L144 106Q160 59 122 50V40Z'],
  ['bud vase', 12, 14, 'M76 12Q84 65 54 81C19 100 51 140 90 140S161 100 126 81Q96 65 104 12Z'],
  ['beaker', 35, 51, 'M39 35L49 133Q90 146 131 133L141 35Z'],
  ['footed bowl', 57, 71, 'M19 57Q14 96 76 113L65 136Q90 143 115 136L104 113Q166 96 161 57Z'],
  ['pitcher', 20, 29, 'M61 20Q76 55 48 74C30 88 38 122 57 136Q90 144 123 136C142 122 150 88 132 74Q104 55 119 20Z'],
  ['bottle', 17, 23, 'M67 17V51Q39 53 39 79V128Q39 141 90 140Q141 141 141 128V79Q141 53 113 51V17Z']
]

const designs = [
  '<path d="M18 70Q90 86 162 70M13 115Q90 132 167 115" stroke-width="5"/><path d="M30 90Q46 72 59 94T90 96T121 94T152 90M30 103Q46 85 59 107T90 109T121 107T152 103" stroke-width="5"/>',
  '<path d="M20 49Q90 63 160 49M19 108Q90 124 161 108" stroke-width="6"/><circle cx="90" cy="84" r="21" fill="var(--trim)" stroke="none"/><path d="M71 87Q90 61 109 87Q90 105 71 87" fill="var(--inlay)" stroke="none"/><circle cx="90" cy="85" r="7" fill="currentColor" stroke="none"/>',
  '<path d="M20 86Q90 103 160 86M44 106Q90 120 136 106" stroke-width="4"/><path d="M28 80Q90 97 152 80M36 97Q90 111 144 97" stroke-dasharray="2 9" stroke-linecap="round"/>',
  '<path d="M35 120Q80 115 110 56M65 112Q70 108 117 111M83 94Q67 89 57 68" stroke-width="3"/><path d="M58 114Q33 107 45 87Q67 90 58 114M88 108Q107 82 130 101Q115 114 88 108M98 77Q124 57 130 76Q111 94 98 77M86 92Q77 66 91 61Q104 70 86 92M71 88Q43 84 56 62Q71 68 71 88" fill="var(--trim)" stroke="none"/><circle cx="77" cy="70" r="6" fill="var(--inlay)" stroke="none"/>',
  '<path d="M20 72H160V132H20Z" fill="url(#lozenges)" stroke="none"/><path d="M24 73H156M24 131H156" stroke-width="4"/>',
  '<path d="M32 51Q90 61 148 51M32 115Q90 128 148 115"/><path d="M26 87Q40 52 54 88T83 88T112 88T141 88T170 88" stroke-width="8"/><path d="M26 98Q40 63 54 99T83 99T112 99T141 99T170 99" stroke="var(--inlay)" stroke-width="5"/>',
  '<path d="M15 68Q90 89 165 68M25 90Q90 109 155 90" stroke-width="4"/><path d="M20 79Q90 99 160 79" stroke-width="12" stroke-dasharray="6 5"/>',
  '<path d="M24 84Q90 101 156 84V138H24Z" fill="var(--trim)" stroke="none"/><path d="M22 97Q90 110 158 97" stroke="var(--inlay)" stroke-width="4"/><path d="M20 113Q90 129 160 113" stroke="currentColor" stroke-width="17" stroke-dasharray="4 11"/>',
  '<path d="M27 64H155M27 116H155" stroke-width="4"/><circle cx="90" cy="89" r="16" fill="var(--inlay)" stroke="none"/><circle cx="90" cy="89" r="22" stroke-width="8" stroke-dasharray="2 6"/><path d="M46 88H58M122 88H134" stroke-width="5"/>'
]

function handle(form) {
  if (form !== 1 && form !== 7) return ''
  const d = form === 1
    ? 'M65 39C8 15 8 78 41 83M115 39C172 15 172 78 139 83'
    : 'M115 46C163 23 175 87 128 105'
  return '<path d="' + d + '" fill="none" stroke="#793e2d" stroke-width="13"/>' +
    '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="10"/>'
}

function defineVessel(shape, design, name) {
  const [, y, r, d] = forms[shape]
  const symbol = document.createElementNS(artwork.namespaceURI, 'g')
  symbol.id = name
  // Static local paths and numeric dimensions only.
  symbol.innerHTML = `
    <clipPath id="${name}-body"><path d="${d}"/></clipPath>
    <ellipse cx="96" cy="140" rx="75" ry="10" fill="url(#shade)"/>
    <ellipse cx="90" cy="139" rx="48" ry="5" fill="url(#shade)"/>
    ${handle(shape)}
    <path d="${d}" fill="currentColor"/>
    <g clip-path="url(#${name}-body)">
      <g fill="none" stroke="var(--trim)" stroke-width="3">${designs[design]}</g>
      <path d="M25 128Q90 145 155 128L155 155H25Z" fill="#b3653c"/>
      <rect width="180" height="148" fill="url(#flecks)"/>
      <path d="${d}" fill="url(#glaze)"/>
      <path d="${d}" fill="url(#foot)"/>
      <path d="M${90 - r + 6} ${y + 3}l1 13" stroke="#fff" stroke-opacity=".42" stroke-linecap="round" stroke-width="4"/>
    </g>
    <ellipse cx="90" cy="${y}" rx="${r}" ry="${4 + r * .068}" fill="#351826" stroke="var(--trim)" stroke-width="3"/>
    <ellipse cx="90" cy="${y + 1.5}" rx="${r - 5}" ry="${1.4 + r * .038}" fill="currentColor" opacity=".5"/>
  `
  artwork.append(symbol)
}

function pot(number) {
  const shape = (number + 3) % forms.length
  const batch = Math.floor((number + 3) / 9) - 40
  const design = (shape + batch + 90) % designs.length
  const glaze = (shape + 5 * batch + Math.floor(batch / 9) + 270) % clay.length
  const [color, base, trim, inlay] = clay[glaze]
  const name = 'pot-' + shape + '-' + design
  if (!document.getElementById(name)) defineVessel(shape, design, name)

  const picture = document.createElementNS(artwork.namespaceURI, 'svg')
  picture.setAttribute('viewBox', '0 0 180 160')
  picture.setAttribute('preserveAspectRatio', 'xMidYMax meet')
  picture.setAttribute('role', 'img')
  picture.setAttribute('aria-label', color + ' ' + forms[shape][0])
  picture.style.color = base
  picture.style.setProperty('--trim', trim)
  picture.style.setProperty('--inlay', inlay)
  const use = document.createElementNS(picture.namespaceURI, 'use')
  use.setAttribute('href', '#' + name)
  picture.append(use)
  return picture
}
