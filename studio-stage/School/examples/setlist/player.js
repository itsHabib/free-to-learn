const player = new setlist.Player()
const el = id => document.getElementById(id)
const clock = seconds => '0:' + String(Math.floor(seconds)).padStart(2, '0')
let audio, source, frame
let oldRow = 0
const follow = document.querySelector('[data-fix]')

function showRows() {
  el('cues').replaceChildren()
  const rows = setlist.cueSheet(el('order').value)
  const marked = setlist.markedTake(rows, player.id, oldRow, follow.getAttribute('aria-pressed') === 'true')
  for (const song of rows) {
    const row = el('cue').content.cloneNode(true)
    const button = row.querySelector('button')
    button.dataset.id = song.id
    button.className = song.id
    button.setAttribute('aria-current', song.id === marked)
    button.querySelector('strong').textContent = song.title
    button.querySelector('small').textContent = song.take
    button.querySelector('.duration').textContent = clock(song.seconds)
    button.onclick = () => choose(song.id)
    el('cues').append(row)
  }
  const row = rows.findIndex(song => song.id === marked)
  const mode = follow.getAttribute('aria-pressed') === 'true' ? 'Following the take.' : 'Keeping the old row.'
  el('comparison').textContent = mode + ' The tick marks ' + rows[row].take + ' in row ' + (row + 1) + '. The player has ' + player.song.take + '.'

}

function choose(id) {
  if (id !== player.id) stopSound()
  player.select(id)
  const song = player.song
  const buttons = [...el('cues').querySelectorAll('button')]
  oldRow = buttons.findIndex(row => row.dataset.id === player.id)
  for (const row of buttons) row.setAttribute('aria-current', row.dataset.id === player.id)
  el('comparison').textContent = 'Selected ' + song.take + ' in row ' + (oldRow + 1) + '. Toggle Track the take and change the sort order.'
  el('sleeve').setAttribute('class', song.id)
  el('sleeve').setAttribute('aria-label', 'A bee plays guitar. The sky is ' + song.sky + '.')
  el('title').textContent = song.title
  el('take').textContent = song.take
  el('length').textContent = clock(song.seconds)
  el('seek').max = song.seconds
  el('notes').replaceChildren(...song.notes.map(pitch => {
    const bar = document.createElement('i')
    bar.style.height = (20 + pitch * 3) + '%'
    return bar
  }))
  paint()
}

// Each bar on the slider is one plucked note. Reuse the sound when seeking.
function music(song) {
  if (song.buffer) return song.buffer
  const rate = audio.sampleRate
  const buffer = audio.createBuffer(1, rate * song.seconds, rate)
  const samples = buffer.getChannelData(0)
  song.notes.forEach((pitch, n) => {
    const frequency = 261.63 * 2 ** (pitch / 12)
    const root = song.roots[Math.floor(n / song.riff.length)]
    const bass = 130.81 * 2 ** (root / 12)
    const start = Math.round(n * rate / 4)
    for (let i = 0; i < rate / 4; i++) {
      const t = i / rate
      const envelope = Math.min(1, 180 * t) * Math.exp(-19 * t) * (1 - 4 * t)
      const low = n % 2 === 0 && song.id !== 'rose' ? Math.sin(2 * Math.PI * bass * t) : 0
      const high = Math.sin(2 * Math.PI * frequency * t)
      samples[start + i] = envelope * (0.19 * high + 0.13 * low)
    }
  })
  song.buffer = buffer
  return buffer
}

function stopSound() {
  cancelAnimationFrame(frame)
  source?.stop()
  source = null
}

function startSound() {
  try {
    audio ??= new AudioContext()
    audio.resume().catch(audioError)
    const clip = audio.createBufferSource()
    clip.buffer = music(player.song)
    clip.connect(audio.destination)
    player.play(audio.currentTime)
    clip.start(player.startedAt, player.offset)
    source = clip
    el('error').hidden = true
    paint()
  } catch {
    audioError()
  }
}

function audioError() {
  stopSound()
  player.seek(player.offset)
  el('error').textContent = 'Sound unavailable. You can still select a take and move the slider.'
  el('error').hidden = false
  paint()
}

function paint() {
  cancelAnimationFrame(frame)
  const time = player.position(audio?.currentTime ?? 0)
  if (time === player.song.seconds) {
    player.seek(time)
    stopSound()
  }
  const playing = player.startedAt !== null
  const label = playing ? 'Pause' : 'Play'
  if (el('play').ariaLabel !== label) el('play').ariaLabel = label
  if (el('elapsed').textContent !== clock(time)) {
    el('elapsed').textContent = clock(time)
    el('seek').value = Math.floor(time)
    el('seek').setAttribute('aria-valuetext', el('seek').value + ' seconds')
  }
  el('notes').style.setProperty('--cursor', (time / player.song.seconds) * 100 + '%')
  if (playing) frame = requestAnimationFrame(paint)
}

el('order').onchange = showRows
follow.onclick = () => {
  follow.setAttribute('aria-pressed', String(follow.getAttribute('aria-pressed') !== 'true'))
  showRows()
}
el('play').onclick = () => {
  if (player.startedAt === null) return startSound()
  player.seek(player.position(audio.currentTime))
  stopSound()
  paint()
}
el('seek').oninput = event => {
  const playing = player.startedAt !== null
  stopSound()
  player.seek(event.target.valueAsNumber)
  if (playing && player.offset < player.song.seconds) startSound()
  else paint()
}

showRows()
choose(player.id)
