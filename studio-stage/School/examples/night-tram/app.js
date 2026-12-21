const $ = id => document.getElementById(id)
const scene = document.querySelector("[data-scene]")
const time = $("time")
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const metres = gap => Number(gap.toFixed(2)) + " m"
const seconds = interval => interval.toFixed(2) + " s"
let byTime = false
let animation = null
let resume = false
let render

function map(near, far) {
  $("near").setAttribute("transform", "translate(" + (690 - near * 30) + ")")
  $("far").setAttribute("transform", "translate(" + (690 - far * 30) + ")")
}

function setView(draw) {
  render = draw
  $("rails").hidden = $("glow").hidden = render === map
  scene.querySelector("svg").toggleAttribute("hidden", render !== map)
  if (animation === null) stop(resume)
  else drawFrame()
}

function start() {
  try {
    const gl = $("rails").getContext("webgl", { antialias: true })
    if (gl) return setView(nightView(gl, $("glow")))
  } catch (error) {
    console.warn("Using the track map.", error)
  }
  setView(map)
}

function drawFrame() {
  const tick = Number(time.value)
  const near = gapAt(tick, 30, byTime)
  const far = gapAt(tick, 60, byTime)
  const stamp = seconds(tick / 30)
  render(near, far)
  $("stamp").textContent = stamp
  $("red").textContent = metres(near)
  $("blue").textContent = metres(far)
  time.setAttribute("aria-valuetext", stamp + ". Lower " + metres(near) + ", upper " + metres(far) + " left.")
  scene.setAttribute("aria-label", "Two trams heading right toward the double stripe at " + stamp + ".")
}

function explain() {
  const tick = Number(time.value)
  $("frame").setAttribute("aria-pressed", !byTime)
  $("elapsed").setAttribute("aria-pressed", byTime)
  let reason = "Both start 16 m away. Move Time forward to compare their gaps."
  if (tick > 0) {
    reason = byTime
      ? "The gaps match. One frame at 30 fps lasts as long as two at 60 fps. Both trams now close the same fraction of the gap in that time."
      : "The lower tram falls behind. Each frame closes the same fraction of the gap, and the upper tram gets twice as many frames."
  }
  $("result").textContent = reason
}

function stop(keepPlace) {
  cancelAnimationFrame(animation)
  animation = null
  resume = keepPlace && +time.value < +time.max
  $("play").textContent = reduced.matches ? "Step" : resume ? "Resume" : "Replay"
  drawFrame()
  explain()
}

function play() {
  if (animation !== null) return stop(true)
  if (reduced.matches) {
    time.value = +time.value >= +time.max ? 0 : +time.value + 3
    return stop(false)
  }
  const offset = resume ? +time.value : 0
  time.value = offset
  drawFrame()
  const start = performance.now()
  $("play").textContent = "Pause"
  $("result").textContent = "Half speed. Pause to compare the gaps at a shared instant."
  function frame(now) {
    const next = offset + Math.max(0, Math.floor((now - start) * 30 / 2000))
    if (next !== +time.value) {
      time.value = next
      if (+time.value >= +time.max) return stop(false)
      drawFrame()
    }
    animation = requestAnimationFrame(frame)
  }
  animation = requestAnimationFrame(frame)
}

for (const value of document.querySelectorAll(".half")) value.textContent = seconds(halfSeconds)
$("double").textContent = seconds(2 * halfSeconds)
$("time").oninput = () => stop(true)
$("frame").onclick = () => { byTime = false; stop(animation !== null || resume) }
$("elapsed").onclick = () => { byTime = true; stop(animation !== null || resume) }
$("reset").onclick = () => { byTime = false; time.value = time.defaultValue; stop(false) }
$("play").onclick = play
reduced.onchange = () => stop(animation !== null || resume)
document.onvisibilitychange = () => { if (document.hidden && animation !== null) stop(true) }
$("rails").addEventListener("webglcontextlost", event => {
  event.preventDefault()
  setView(map)
})
$("rails").addEventListener("webglcontextrestored", start)
start()
