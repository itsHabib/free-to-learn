(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const tabs = [...document.querySelectorAll('#tabs button')]
  const stops = [10, 110, 210]
  const duration = 1000
  const pause = 450 // Hold each side of the tap during replay, on the same clock reading.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const px = n => Number(n.toFixed(1)) + '\u00a0px'
  const pressed = (id, on) => $(id).setAttribute('aria-pressed', on)
  const name = x => tabs[stops.indexOf(x)].textContent
  const seek = $('seek')
  let first, second, cut, target, prior, mine = true
  let frame, resumeAt, beforeTap

  function useRule(useMine) {
    stop()
    mine = useMine
    prior = position(first, first.start + cut)
    let left = prior
    if (mine) {
      try {
        left = tabStart(Object.freeze({ ...first }), first.start + cut)
        if (!Number.isFinite(left) || left < 10 || left > 210) throw new RangeError()
        $('fault').hidden = true
      } catch {
        mine = false
        $('fault').textContent = 'Check tabStart in job.js. Return a number from 10 to 210, then reload. Showing the worked version.'
        $('fault').hidden = false
      }
    }
    if (!mine) left = workedTabStart(first, first.start + cut)
    second = { from: left, to: target, start: first.start + cut, duration }
    seek.max = cut + duration
    pressed('mine', mine)
    pressed('worked', !mine)
    $('filename').textContent = mine ? 'Your file · job.js' : 'Worked version · answer.js'
    $('source').textContent = (mine ? tabStart : workedTabStart).toString()
    showTap()
    draw(cut, false)
  }

  function showTap() {
    const jump = Math.abs(second.from - prior)
    const smooth = jump < 1e-8
    $('prior').textContent = px(prior)
    $('next').textContent = px(second.from)
    $('jump').textContent = smooth ? px(0) : jump < .1 ? '<0.1 px' : px(jump)
    $('result').classList.toggle('smooth', smooth)
    if (smooth) {
      $('note').textContent = 'The slide to ' + name(target) + ' picks up at ' + px(prior) + '. Try another timing or tap the tabs yourself.'
    } else if (second.from === first.to && stops.includes(first.to)) {
      $('note').textContent = 'Your file starts the next move at ' + name(first.to) + ', but the line hasn’t reached it. Try the worked version.'
    } else {
      $('note').textContent = 'At the tap on ' + name(target) + ', the line skips from ' + px(prior) + ' to ' + px(second.from) + '. Can you make both readings match?'
    }
    const gap = $('gap')
    gap.style.left = Math.min(prior, second.from) / 3 + '%'
    gap.style.width = jump / 3 + '%'

    // Horizontal position shows replay time. Height shows the underline's left edge.
    const x = 400 * cut / +seek.max
    const y = left => (210 - left) * .6
    $('trace-a').setAttribute('d', 'M0 ' + y(first.from) + ' L' + x + ' ' + y(prior))
    $('trace-b').setAttribute('d', 'M' + x + ' ' + y(second.from) + ' L400 ' + y(target))
    $('cut').setAttribute('d', 'M' + x + ' 0V120')
    $('skip').setAttribute('d', 'M' + x + ' ' + y(prior) + ' V' + y(second.from))
    for (const [id, point] of [['departure', prior], ['arrival', second.from]]) {
      $(id).style.left = x / 4 + '%'
      $(id).style.top = (210 - point) / 2 + '%'
      $(id).hidden = smooth
    }
    $('chart').setAttribute('aria-label',
      'Left edge over time. From ' + px(first.from) + ' to ' + px(prior) +
      ' in ' + cut + ' ms. Then from ' + px(second.from) + ' to ' + px(target) + ' in one second.')
  }

  function draw(time, before = time < cut) {
    beforeTap = before
    seek.value = time
    const move = before ? first : second
    const left = position(move, first.start + time)
    const tab = before && time === 0 && stops.includes(first.from) ? first.from : move.to
    tabs.forEach((button, i) => {
      const active = stops[i] === tab
      button.setAttribute('aria-selected', active)
      button.tabIndex = active ? 0 : -1
      $(button.getAttribute('aria-controls')).hidden = !active
    })
    $('underline').style.left = left / 3 + '%'
    $('gap').hidden = time !== cut || Math.abs(prior - second.from) < .1
    pressed('before', time === cut && before)
    pressed('after', time === cut && !before)
    $('clock').textContent = time + ' ms'
    $('reading').textContent = px(left)
    seek.setAttribute('aria-valuetext', time + ' milliseconds, ' + px(left) +
      (time === cut ? (before ? ' before the tap' : ' after the tap') : ''))
    const fraction = time / +seek.max
    $('now').setAttribute('d', 'M' + 400 * fraction + ' 0V120')
    $('marker').style.left = fraction * 100 + '%'
    $('marker').style.top = (210 - left) / 2 + '%'
  }

  function stop(resume = null) {
    cancelAnimationFrame(frame)
    frame = null
    resumeAt = resume
    $('play').textContent = reduced.matches ? 'Step' : resume === null ? 'Replay' : 'Resume'
  }

  function step() {
    const time = +seek.value
    if (time === +seek.max) return draw(0, true)
    if (time < cut) return draw(Math.min(time + 100, cut), true)
    if (beforeTap) return draw(cut, false)
    draw(Math.min(time + 100, +seek.max))
  }

  function play(offset = 0) {
    const start = performance.now()
    $('play').textContent = 'Pause'
    function tick(stamp) {
      const elapsed = offset + Math.max(0, stamp - start)
      resumeAt = elapsed
      const before = elapsed < cut + pause
      const time = before ? Math.min(cut, elapsed) : Math.max(cut, elapsed - 2 * pause)
      draw(Math.min(+seek.max, Math.floor(time)), before)
      if (time >= +seek.max) return stop()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  function demo(percent) {
    first = { from: 10, to: 110, start: 0, duration }
    target = 210
    cut = duration * percent / 100
    pressed('early', percent === 40)
    pressed('late', percent === 70)
    useRule(mine)
  }

  // Tapping a real tab turns the current move into the first leg of a new replay.
  function tapTab(to) {
    let current = beforeTap ? first : second
    if (beforeTap && +seek.value === 0 && stops.includes(first.from)) {
      // At the start of a paused replay, no one has tapped Times yet.
      if (to === first.from) return
      current = { ...first, to: first.from }
    } else if (current.to === to) {
      if (!beforeTap && frame === null && +seek.value < +seek.max) {
        if (reduced.matches) draw(+seek.max)
        else play(+seek.value + 2 * pause)
      }
      return
    }
    cut = first.start + Number(seek.value) - current.start
    first = current
    target = to
    pressed('early', false)
    pressed('late', false)
    useRule(mine)
    if (reduced.matches) draw(+seek.max)
    else play(cut + 2 * pause)
  }

  tabs.forEach((button, index) => {
    button.onclick = () => tapTab(stops[index])
    button.onkeydown = event => {
      const dest = { ArrowRight: (index + 1) % 3, ArrowLeft: (index + 2) % 3, Home: 0, End: 2 }[event.key]
      if (dest === undefined) return
      event.preventDefault()
      tabs[dest].focus()
      tabs[dest].click()
    }
  })
  $('mine').onclick = () => useRule(true)
  $('worked').onclick = () => useRule(false)
  $('early').onclick = () => demo(40)
  $('late').onclick = () => demo(70)
  $('before').onclick = () => { stop(); draw(cut, true) }
  $('after').onclick = () => { stop(); draw(cut, false) }
  $('play').onclick = () => {
    if (reduced.matches) return step()
    if (frame !== null) return stop(resumeAt)
    play(resumeAt ?? 0)
  }
  seek.oninput = () => {
    const now = +seek.value
    stop(now === +seek.max ? null : now < cut ? now : now + 2 * pause)
    draw(now)
  }
  reduced.onchange = () => stop()
  document.onvisibilitychange = () => {
    if (document.hidden && frame !== null) stop(resumeAt)
  }
  demo(40)
})()
