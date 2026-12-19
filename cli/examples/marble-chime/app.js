const pick = selector => document.querySelector(selector)
const secondsPerSpace = 1
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const play = pick('#play')
const slider = pick('#time')
const sound = pick('#sound')
const names = ['A', 'B', 'C']
const x = space => 120 + space * 110
let fromRight = false
let onContact = false
let current = frame(2, secondsPerSpace, fromRight, onContact)
let animation = 0
let paused = false
let audio

function describeAudioError() {
  sound.checked = false
  pick('#audioStatus').textContent = 'Sound is unavailable. You can follow the lights and time labels.'
}

function enableSound() {
  if (!sound.checked) return
  try {
    audio ??= new AudioContext()
    audio.resume().catch(describeAudioError)
  } catch {
    describeAudioError()
  }
}

function ring(index) {
  if (!audio || !sound.checked) return
  const now = audio.currentTime
  const note = audio.createOscillator()
  const envelope = audio.createGain()
  note.frequency.value = [392, 494, 587][index]
  envelope.gain.setValueAtTime(0, now)
  envelope.gain.linearRampToValueAtTime(.075, now + .006)
  envelope.gain.exponentialRampToValueAtTime(.0001, now + .65)
  note.connect(envelope).connect(audio.destination)
  note.start(now)
  note.stop(now + .7)
}

function track() {
  slider.max = current.duration
  pick('#track').innerHTML = Array.from({ length: 7 }, (_, space) => `
    <text x="${x(space)}" y="477" text-anchor="middle" fill="#fff2c7" font-size="38"
      font-weight="690">${space}</text>`).join('')
  pick('#math').textContent = `The numbers below the marble mark spaces from 0 to 6. Start on the right at 6. After ${2 * secondsPerSpace} s, look for the marble at 4. The marble takes ${secondsPerSpace} s per space. From the left, A sits 1 space away, B sits 3 spaces away and C sits 5 spaces away. With On contact, B rings at 3 × ${secondsPerSpace} = ${3 * secondsPerSpace} s.`
}

function chime({ space, lit, at }, index) {
  const color = lit ? '#fff2a3' : '#a4c3ba'
  return `<g transform="translate(${x(space)} 0)">
    ${lit ? '<circle cy="186" r="134" fill="url(#halo)"/><use href="#rays"/>' : ''}
    <use href="#bell" opacity="${lit ? 1 : .62}"/>
    <text y="197" fill="#35202a" font-size="51" font-weight="850" text-anchor="middle">${names[index]}</text>
    <rect x="-81" y="279" width="162" height="52" rx="25" fill="${lit ? color : '#163336'}"
      stroke="${color}" stroke-width="3"/>
    <text y="317" fill="${lit ? '#452220' : '#faf3dc'}" font-size="36" font-weight="670"
      text-anchor="middle">${lit ? at + ' s' : 'Waiting'}</text>
    <path d="M0 402V345M-12 357L0 345L12 357" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <rect x="-29" y="401" width="58" height="13" rx="6" fill="${lit ? '#ff9d42' : '#a4c3ba'}" stroke="#412f2b" stroke-width="2"/>
    <path d="M-20 405H20" stroke="${color}" stroke-linecap="round" stroke-width="4"/>
  </g>`
}

function explain() {
  const { chimes } = current
  const struck = chimes.filter(chime => chime.lit)
  const title = ['No chimes yet', 'One chime', 'Two chimes', 'Three chimes'][struck.length]
  const order = fromRight ? 'C through B to A' : 'A through B to C'
  const message = onContact
    ? `The marble travels from ${order}. Each chime rings when the marble reaches its switch.`
    : 'The first switch rings all three. The diagram gives them one time, even though the marble reaches each switch in turn.'
  pick('#count').textContent = title
  pick('#explain').textContent = message
  const states = chimes.map(({ lit, at }, index) =>
    names[index] + (lit ? ' rang at ' + at + ' seconds' : ' is waiting'))
  pick('[data-scene]').setAttribute('aria-label',
    `Marble rolling from the ${fromRight ? 'right' : 'left'}. ${states.join('. ')}.`)
}

function transport() {
  if (motion.matches) {
    play.textContent = current.time >= current.duration ? 'Reset' : 'Step'
    return
  }
  play.textContent = animation ? 'Pause' : paused ? 'Resume' : 'Replay'
}

function show(seconds, duringPlayback = false) {
  const before = current
  current = frame(seconds, secondsPerSpace, fromRight, onContact)
  const { time, position, chimes } = current
  pick('#ball').setAttribute('transform', `translate(${x(position)} 377)`)
  const angle = (position - (fromRight ? 6 : 0)) * 110 / 37 * 180 / Math.PI
  pick('#swirl').setAttribute('transform', `rotate(${angle})`)
  slider.value = time
  const stamp = Math.floor(time * 100) / 100
  slider.setAttribute('aria-valuetext', stamp + ' seconds')
  pick('#stamp').textContent = stamp + ' s'
  const crossed = chimes.some((chime, index) => chime.lit !== before.chimes[index].lit)
  if (duringPlayback && !crossed) return
  if (duringPlayback) chimes.forEach(({ lit }, index) => {
    if (lit && !before.chimes[index].lit) ring(index)
  })
  pick('#chimes').innerHTML = chimes.map(chime).join('')
  explain()
}

function stop(canResume = false) {
  cancelAnimationFrame(animation)
  animation = 0
  paused = canResume
  transport()
}

function playback() {
  if (animation) return stop(true)
  if (motion.matches) {
    if (current.time >= current.duration) show(0)
    else show(current.time + secondsPerSpace, true)
    return transport()
  }
  if (!paused) show(0)
  const start = performance.now() - current.time * 1000
  function update(now) {
    show((now - start) / 1000, true)
    if (current.time >= current.duration) return stop()
    animation = requestAnimationFrame(update)
  }
  animation = requestAnimationFrame(update)
  transport()
}

function settings(contact, right) {
  onContact = contact
  fromRight = right
  pick('#all').setAttribute('aria-pressed', !onContact)
  pick('[data-fix]').setAttribute('aria-pressed', onContact)
  pick('#left').setAttribute('aria-pressed', !fromRight)
  pick('#right').setAttribute('aria-pressed', fromRight)
  show(current.time)
  stop()
}

pick('#all').addEventListener('click', () => settings(false, fromRight))
pick('[data-fix]').addEventListener('click', () => settings(true, fromRight))
pick('#left').addEventListener('click', () => settings(onContact, false))
pick('#right').addEventListener('click', () => settings(onContact, true))
slider.addEventListener('input', () => {
  show(Number(slider.value))
  stop()
})
play.addEventListener('click', playback)
sound.addEventListener('change', enableSound)
motion.addEventListener('change', () => stop())
document.addEventListener('visibilitychange', () => {
  if (document.hidden && animation) stop(true)
})
track()
show(current.time)
transport()
